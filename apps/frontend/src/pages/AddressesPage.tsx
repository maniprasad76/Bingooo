import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { m, AnimatePresence, useReducedMotion } from 'framer-motion';
import { MapPin, Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { api } from '../lib/api/client';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../components/ui/ToastContext';
import { SEO } from '../components/common/SEO';

export function AddressesPage() {
  const shouldReduceMotion = useReducedMotion();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: () => api.get<any[]>('/users/addresses'),
  });

  const addAddressMutation = useMutation({
    mutationFn: (data: any) => api.post<any>('/users/addresses', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      setShowAddForm(false);
      toast({ title: 'Address added', variant: 'success' });
    },
  });

  const deleteAddressMutation = useMutation({
    mutationFn: (id: string) => api.delete<any>(`/users/addresses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
      toast({ title: 'Address removed', variant: 'default' });
    },
  });

  const handleAddSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    addAddressMutation.mutate({
      name: fd.get('name'),
      phone: fd.get('phone'),
      line1: fd.get('line1'),
      city: fd.get('city'),
      state: fd.get('state'),
      postalCode: fd.get('postalCode'),
    });
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF]">
    <div className="container-page py-8 sm:py-12 space-y-6">
      <SEO
        title="Saved Addresses"
        description="Manage your delivery addresses and shipping destinations for quick, effortless checkout at Bingooo."
        noindex={true}
      />
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E5E5E5]">
        <div>
          <h1 className="font-heading font-bold tracking-tight text-3xl sm:text-4xl text-[#111111]">Saved Addresses</h1>
          <p className="text-body text-[#737373] mt-1">Manage your delivery destinations</p>
        </div>
        <Button variant="primary" size="md" onClick={() => setShowAddForm(!showAddForm)}>
          <Plus size={16} /> Add New Address
        </Button>
      </div>

      <AnimatePresence>
        {showAddForm && (
          <m.form
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleAddSubmit}
            className="overflow-hidden rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-sm space-y-4 max-w-xl"
          >
            <h3 className="font-heading font-bold tracking-tight text-2xl text-[#111111]">New Delivery Address</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Name" name="name" required defaultValue="John Doe" />
              <Input label="Phone" name="phone" required defaultValue="9876543210" />
            </div>
            <Input label="Address Line 1" name="line1" required defaultValue="100ft Road, Indiranagar" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input label="City" name="city" required defaultValue="Bengaluru" />
              <Input label="State" name="state" required defaultValue="Karnataka" />
              <Input label="PIN Code" name="postalCode" required defaultValue="560038" />
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" loading={addAddressMutation.isPending}>
                Save Address
              </Button>
            </div>
          </m.form>
        )}
      </AnimatePresence>

      {isLoading ? (
        <div className="py-16 text-center text-[#737373]">Loading addresses...</div>
      ) : addresses.length === 0 && !showAddForm ? (
        <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-dashed border-[#E5E5E5] bg-[#FAFAFA]">
          <MapPin size={32} className="text-[#111111] mb-3" />
          <h3 className="font-heading font-bold tracking-tight text-2xl text-[#111111]">No Saved Addresses</h3>
          <p className="text-body text-[#737373] mt-1">Add an address to make checkout faster.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {addresses.map((addr: any) => (
              <m.div
                key={addr.id}
                layout
                initial={shouldReduceMotion ? false : { opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? undefined : { opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                whileHover={shouldReduceMotion ? undefined : { y: -2 }}
                className="rounded-2xl border border-[#E5E5E5] bg-white p-6 shadow-sm flex justify-between items-start transition-all hover:shadow-md"
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-body font-bold text-[#111111]">{addr.name}</span>
                    {addr.is_default && (
                      <span className="flex items-center gap-1 text-[11px] font-bold text-[#111111] bg-[#FAFAFA] border border-[#E5E5E5] px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 size={12} /> Default
                      </span>
                    )}
                  </div>
                  <p className="text-caption text-[#737373] leading-relaxed">
                    {addr.line1}<br />
                    {addr.city}, {addr.state} - {addr.postal_code}<br />
                    Phone: {addr.phone}
                  </p>
                </div>

                <m.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => deleteAddressMutation.mutate(addr.id)}
                  className="text-[#737373] hover:text-[#111111] p-2 transition-colors rounded-full"
                  aria-label="Delete address"
                >
                  <Trash2 size={16} />
                </m.button>
              </m.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
    </div>
  );
}
