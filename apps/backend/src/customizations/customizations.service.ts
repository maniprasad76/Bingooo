import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { db, saveDb } from '../common/database/store';
import { normalizeStudioConfig, type StudioConfig } from './studio-config';

@Injectable()
export class CustomizationsService {
  /** Save a new custom design from the Customizer Studio */
  saveCustomization(data: {
    userId?: string;
    productId: string;
    productSlug?: string;
    designJson: any;
    previewKey?: string;
    printFileKey?: string;
    printSpec?: any;
    customerNotes?: string;
  }) {
    const product = db.products.find(
      (p) => p.id === data.productId || p.slug === data.productId || p.slug === data.productSlug,
    );

    const user = data.userId ? db.users.find((u) => u.id === data.userId) : null;

    const customization = {
      id: `cust-${Date.now()}`,
      user_id: data.userId || 'usr-cust-1',
      product_id: product ? product.id : data.productId,
      product_title: product ? product.title : 'Custom Apparel',
      status: 'approved', // ready for print
      print_status: 'ready_to_print',
      design_json: data.designJson || {},
      preview_url: data.previewKey || data.designJson?.garment?.frontImageUrl || null,
      print_file_key: data.printFileKey || null,
      print_spec: data.printSpec || {
        method: 'DTG (Direct-to-Garment)',
        placement: 'Chest & Back Print',
        resolutionDPI: 300,
        colorSpace: 'CMYK',
      },
      customer_name: user ? user.full_name : 'Customer',
      customer_email: user ? user.email : 'customer@bingooo.in',
      customer_notes: data.customerNotes || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    db.customizations.unshift(customization);

    // Push notification to admin print queue
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      category: 'custom',
      severity: 'warning',
      title: `New Custom Design Submitted (#${customization.id})`,
      description: `${customization.customer_name} created artwork for ${customization.product_title}`,
      link_href: '/custom-orders',
      link_text: 'Open Custom Print Queue →',
      is_read: false,
      created_at: new Date().toISOString(),
    });

    saveDb();
    return customization;
  }

  findById(id: string) {
    const cust = db.customizations.find((c) => c.id === id);
    if (!cust) throw new NotFoundException({ code: 'CUSTOMIZATION_NOT_FOUND', message: 'Customization not found' });
    const product = db.products.find((p) => p.id === cust.product_id);
    return {
      ...cust,
      product: product
        ? { id: product.id, title: product.title, slug: product.slug, basePrice: product.base_price }
        : null,
    };
  }

  findByUser(userId: string) {
    const list = db.customizations.filter((c) => c.user_id === userId);
    return list.map((cust) => {
      const product = db.products.find((p) => p.id === cust.product_id);
      return {
        ...cust,
        product: product ? { id: product.id, title: product.title, slug: product.slug } : null,
      };
    });
  }

  updateStatus(id: string, status: string, printStatus?: string) {
    const cust = db.customizations.find((c) => c.id === id);
    if (!cust) throw new NotFoundException({ code: 'CUSTOMIZATION_NOT_FOUND', message: 'Customization not found' });
    cust.status = status;
    if (printStatus) cust.print_status = printStatus;
    cust.updated_at = new Date().toISOString();
    return cust;
  }

  getQueue(query?: { status?: string; search?: string }) {
    let items = [...db.customizations];
    if (query?.status && query.status !== 'all') {
      items = items.filter((c) => c.status === query.status || c.print_status === query.status);
    }
    if (query?.search) {
      const term = query.search.toLowerCase();
      items = items.filter(
        (c) =>
          c.customer_name?.toLowerCase().includes(term) ||
          c.product_title?.toLowerCase().includes(term) ||
          c.id?.toLowerCase().includes(term),
      );
    }
    return items.map((cust) => {
      const product = db.products.find((p) => p.id === cust.product_id);
      return {
        ...cust,
        product: product ? { id: product.id, title: product.title, slug: product.slug } : null,
      };
    });
  }

  /** Bulk custom requirements inquiry methods */
  getRequirements(query?: { status?: string; search?: string }) {
    let items = [...(db.custom_requirements || [])];
    if (query?.status && query.status !== 'all') {
      items = items.filter((r) => r.status === query.status);
    }
    if (query?.search) {
      const q = query.search.toLowerCase();
      items = items.filter(
        (r) =>
          r.customerName?.toLowerCase().includes(q) ||
          r.customerEmail?.toLowerCase().includes(q) ||
          r.garmentType?.toLowerCase().includes(q) ||
          r.description?.toLowerCase().includes(q),
      );
    }
    return items;
  }

  createRequirement(data: any) {
    const cleanText = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
    const customerName = cleanText(data?.customerName, 120);
    const customerEmail = cleanText(data?.customerEmail, 180);
    if (!customerName || !customerEmail || !customerEmail.includes('@')) {
      throw new BadRequestException({
        code: 'INVALID_REQUIREMENT',
        message: 'Please provide your name and a valid email address.',
      });
    }

    const quantity = Math.max(1, Math.min(5000, Math.round(Number(data?.quantity) || 1)));
    const newReq = {
      id: `cr-${Date.now()}`,
      customerName,
      customerEmail,
      customerPhone: cleanText(data?.customerPhone, 30),
      garmentType: cleanText(data?.garmentType, 120) || 'Custom Apparel',
      quantity,
      printPlacements: Array.isArray(data?.printPlacements)
        ? data.printPlacements.map((p: unknown) => cleanText(p, 80)).filter(Boolean).slice(0, 6)
        : ['Front Chest'],
      targetDate: cleanText(data?.targetDate, 40),
      estimatedBudget: Math.max(0, Number(data?.estimatedBudget) || 0),
      status: 'new',
      description: cleanText(data?.description, 1500),
      attachmentName: cleanText(data?.attachmentName, 160) || null,
      attachmentUrl: cleanText(data?.attachmentUrl, 400) || null,
      internalNotes: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    db.custom_requirements.unshift(newReq);
    saveDb();
    return newReq;
  }

  updateRequirement(id: string, data: Partial<{ status: string; estimatedBudget: number; internalNotes: string }>) {
    const req = db.custom_requirements.find((r) => r.id === id);
    if (!req) {
      throw new NotFoundException({ code: 'REQUIREMENT_NOT_FOUND', message: 'Custom requirement not found.' });
    }
    if (data.status) req.status = data.status;
    if (data.estimatedBudget !== undefined) req.estimatedBudget = Number(data.estimatedBudget);
    if (data.internalNotes !== undefined) req.internalNotes = data.internalNotes;
    req.updated_at = new Date().toISOString();
    return req;
  }

  /** Custom studio catalogue, managed entirely from the admin panel. */
  getStudioConfig(): StudioConfig {
    if (!db.customizer_config || !Array.isArray(db.customizer_config.garments)) {
      return { garments: [], updatedAt: null };
    }
    const normalized = normalizeStudioConfig(db.customizer_config, false);
    // One-time cleanup of stored data (e.g. links to the removed bundled mockups).
    if (JSON.stringify(normalized) !== JSON.stringify({ garments: db.customizer_config.garments, updatedAt: db.customizer_config.updatedAt ?? null })) {
      db.customizer_config = normalized;
      saveDb();
    }
    return normalized;
  }

  updateStudioConfig(data: any): StudioConfig {
    const normalized = normalizeStudioConfig(data, true);
    db.customizer_config = { garments: normalized.garments, updatedAt: new Date().toISOString() };
    saveDb();
    return db.customizer_config;
  }

  private saveGarments(garments: any[]) {
    return this.updateStudioConfig({ garments });
  }

  private findGarment(garmentId: string) {
    const config = this.getStudioConfig();
    const garment = config.garments.find((g) => g.id === garmentId);
    if (!garment) {
      throw new NotFoundException({ code: 'GARMENT_NOT_FOUND', message: `Garment ${garmentId} not found` });
    }
    return { config, garment };
  }

  addColorToGarment(garmentId: string, colorData: any) {
    const { config, garment } = this.findGarment(garmentId);
    garment.colors = [...garment.colors.filter((c) => c.id !== colorData?.id), { ...colorData, isActive: colorData?.isActive !== false }];
    const saved = this.saveGarments(config.garments);
    const updated = saved.garments.find((g) => g.id === garmentId)!;
    return { garment: updated, color: updated.colors[updated.colors.length - 1] };
  }

  updateGarmentColor(garmentId: string, colorId: string, colorData: any) {
    const { config, garment } = this.findGarment(garmentId);
    const color = garment.colors.find((c) => c.id === colorId);
    if (!color) {
      throw new NotFoundException({ code: 'COLOR_NOT_FOUND', message: `Color ${colorId} not found` });
    }
    Object.assign(color, colorData, { id: colorId });
    const saved = this.saveGarments(config.garments);
    const updated = saved.garments.find((g) => g.id === garmentId)!;
    return { garment: updated, color: updated.colors.find((c) => c.id === colorId) };
  }

  deleteGarmentColor(garmentId: string, colorId: string) {
    const { config, garment } = this.findGarment(garmentId);
    garment.colors = garment.colors.filter((c) => c.id !== colorId);
    const saved = this.saveGarments(config.garments);
    return { success: true, garment: saved.garments.find((g) => g.id === garmentId) };
  }
}

