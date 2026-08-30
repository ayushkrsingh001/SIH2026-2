import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../hooks/useAuth';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';

export const VetInventory = () => {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [newItem, setNewItem] = useState({
    item_name: '',
    category: 'medicine',
    quantity: '',
    unit: 'vials',
    expiry_date: ''
  });

  useEffect(() => {
    fetchInventory();
  }, [user]);

  const fetchInventory = async () => {
    if (!user) return;
    setLoading(true);
    const { data, error } = await supabase
      .from('vet_inventory')
      .select('*')
      .eq('vet_id', user.id)
      .order('expiry_date', { ascending: true });
    
    if (error) console.error(error);
    else setItems(data || []);
    setLoading(false);
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const { error } = await supabase.from('vet_inventory').insert([{
      vet_id: user.id,
      item_name: newItem.item_name,
      category: newItem.category,
      quantity: parseInt(newItem.quantity),
      unit: newItem.unit,
      expiry_date: newItem.expiry_date || null
    }]);

    if (error) {
      alert('Failed to add item');
      console.error(error);
    } else {
      setNewItem({
        item_name: '',
        category: 'medicine',
        quantity: '',
        unit: 'vials',
        expiry_date: ''
      });
      fetchInventory();
    }
  };

  const handleDelete = async (id: string) => {
    if(!window.confirm('Are you sure you want to delete this item?')) return;
    const { error } = await supabase.from('vet_inventory').delete().eq('id', id);
    if (error) alert('Failed to delete item');
    else fetchInventory();
  };

  return (
    <div className="w-full max-w-6xl mx-auto flex flex-col gap-6">
      <button 
        onClick={() => window.location.href = '/vet/portal'}
        className="flex items-center gap-1 text-gray-500 hover:text-purple-600 font-bold transition-colors w-fit"
      >
        <span className="material-symbols-outlined">arrow_back</span>
        {t('back_to_dashboard')}
      </button>
      
      <div className="flex items-center gap-3 border-b pb-4">
        <span className="material-symbols-outlined text-4xl text-purple-600 bg-purple-50 p-2 rounded-xl">medication</span>
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">{t('inventory_title')}</h1>
          <p className="text-gray-500">{t('inventory_subtitle')}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>{t('add_item')}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddItem} className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase">{t('item_name')}</label>
                  <Input required value={newItem.item_name} onChange={e => setNewItem({...newItem, item_name: e.target.value})} placeholder="e.g. FMD Vaccine" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase">{t('category')}</label>
                  <select 
                    className="w-full p-2 border border-gray-300 rounded-lg"
                    value={newItem.category}
                    onChange={e => setNewItem({...newItem, category: e.target.value})}
                  >
                    <option value="vaccine">{t('vaccine')}</option>
                    <option value="medicine">{t('medicine')}</option>
                    <option value="equipment">{t('equipment')}</option>
                    <option value="supplement">{t('supplement')}</option>
                  </select>
                </div>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-gray-600 mb-1 uppercase">{t('quantity')}</label>
                    <Input type="number" min="0" required value={newItem.quantity} onChange={e => setNewItem({...newItem, quantity: e.target.value})} placeholder="0" />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-gray-600 mb-1 uppercase">{t('unit')}</label>
                    <select 
                      className="w-full p-2 border border-gray-300 rounded-lg"
                      value={newItem.unit}
                      onChange={e => setNewItem({...newItem, unit: e.target.value})}
                    >
                      <option value="vials">{t('vials')}</option>
                      <option value="tablets">{t('tablets')}</option>
                      <option value="bottles">{t('bottles')}</option>
                      <option value="units">{t('units')}</option>
                      <option value="boxes">{t('boxes')}</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1 uppercase">{t('expiry_date')}</label>
                  <Input type="date" value={newItem.expiry_date} onChange={e => setNewItem({...newItem, expiry_date: e.target.value})} />
                </div>
                <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700">{t('add_to_inventory')}</Button>
              </form>
            </CardContent>
          </Card>
        </div>
        
        <div className="md:col-span-2">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>{t('current_stock')}</CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center p-8 text-gray-500">{t('loading_inventory')}</div>
              ) : items.length === 0 ? (
                <div className="text-center p-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                  <span className="material-symbols-outlined text-4xl text-gray-400 mb-2">inventory_2</span>
                  <p className="text-gray-500">{t('inventory_empty')}</p>
                </div>
              ) : (
                <div className="flex flex-col gap-6">
                  {/* Summary Cards */}
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
                      <span className="material-symbols-outlined text-blue-600 text-3xl">vaccines</span>
                      <p className="text-2xl font-black text-blue-800 mt-1">{items.filter(i => i.category === 'vaccine').length}</p>
                      <p className="text-xs font-bold text-blue-600 uppercase">{t('vaccines')}</p>
                    </div>
                    <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-center">
                      <span className="material-symbols-outlined text-purple-600 text-3xl">medication</span>
                      <p className="text-2xl font-black text-purple-800 mt-1">{items.filter(i => i.category === 'medicine').length}</p>
                      <p className="text-xs font-bold text-purple-600 uppercase">{t('medicines')}</p>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
                      <span className="material-symbols-outlined text-gray-600 text-3xl">build</span>
                      <p className="text-2xl font-black text-gray-800 mt-1">{items.filter(i => i.category === 'equipment').length}</p>
                      <p className="text-xs font-bold text-gray-600 uppercase">{t('equipment')}</p>
                    </div>
                  </div>

                  {/* Vaccines Section */}
                  {items.filter(i => i.category === 'vaccine').length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b-2 border-blue-200">
                        <span className="material-symbols-outlined text-blue-600">vaccines</span>
                        <h3 className="font-black text-blue-900 text-lg uppercase tracking-wide">{t('vaccines')}</h3>
                        <span className="ml-auto bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded-full">{items.filter(i => i.category === 'vaccine').length} {t('items')}</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="bg-blue-50 text-blue-800 uppercase text-xs">
                              <th className="p-3 rounded-tl-lg">{t('item_name')}</th>
                              <th className="p-3">{t('quantity')}</th>
                              <th className="p-3">{t('expiry_date')}</th>
                              <th className="p-3 rounded-tr-lg">{t('actions')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {items.filter(i => i.category === 'vaccine').map(item => {
                              const isExpired = item.expiry_date && new Date(item.expiry_date) < new Date();
                              const expiresSoon = item.expiry_date && new Date(item.expiry_date) < new Date(Date.now() + 30*24*60*60*1000) && !isExpired;
                              return (
                                <tr key={item.id} className="border-b border-gray-100 hover:bg-blue-50/50">
                                  <td className="p-3 font-bold text-gray-900">{item.item_name}</td>
                                  <td className="p-3 font-medium">{item.quantity} {item.unit}</td>
                                  <td className="p-3">
                                    {item.expiry_date ? (
                                      <span className={`flex items-center gap-1 ${isExpired ? 'text-red-600 font-bold' : expiresSoon ? 'text-orange-600 font-bold' : 'text-gray-600'}`}>
                                        {isExpired && <span className="material-symbols-outlined text-[14px]">warning</span>}
                                        {new Date(item.expiry_date).toLocaleDateString()}
                                      </span>
                                    ) : <span className="text-gray-400">-</span>}
                                  </td>
                                  <td className="p-3">
                                    <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700 bg-red-50 p-1.5 rounded-md hover:bg-red-100 transition-colors">
                                      <span className="material-symbols-outlined text-[16px] block">delete</span>
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Medicines Section */}
                  {items.filter(i => i.category === 'medicine').length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b-2 border-purple-200">
                        <span className="material-symbols-outlined text-purple-600">medication</span>
                        <h3 className="font-black text-purple-900 text-lg uppercase tracking-wide">{t('medicines')}</h3>
                        <span className="ml-auto bg-purple-100 text-purple-800 text-xs font-bold px-2 py-0.5 rounded-full">{items.filter(i => i.category === 'medicine').length} {t('items')}</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="bg-purple-50 text-purple-800 uppercase text-xs">
                              <th className="p-3 rounded-tl-lg">{t('item_name')}</th>
                              <th className="p-3">{t('quantity')}</th>
                              <th className="p-3">{t('expiry_date')}</th>
                              <th className="p-3 rounded-tr-lg">{t('actions')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {items.filter(i => i.category === 'medicine').map(item => {
                              const isExpired = item.expiry_date && new Date(item.expiry_date) < new Date();
                              const expiresSoon = item.expiry_date && new Date(item.expiry_date) < new Date(Date.now() + 30*24*60*60*1000) && !isExpired;
                              return (
                                <tr key={item.id} className="border-b border-gray-100 hover:bg-purple-50/50">
                                  <td className="p-3 font-bold text-gray-900">{item.item_name}</td>
                                  <td className="p-3 font-medium">{item.quantity} {item.unit}</td>
                                  <td className="p-3">
                                    {item.expiry_date ? (
                                      <span className={`flex items-center gap-1 ${isExpired ? 'text-red-600 font-bold' : expiresSoon ? 'text-orange-600 font-bold' : 'text-gray-600'}`}>
                                        {isExpired && <span className="material-symbols-outlined text-[14px]">warning</span>}
                                        {new Date(item.expiry_date).toLocaleDateString()}
                                      </span>
                                    ) : <span className="text-gray-400">-</span>}
                                  </td>
                                  <td className="p-3">
                                    <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700 bg-red-50 p-1.5 rounded-md hover:bg-red-100 transition-colors">
                                      <span className="material-symbols-outlined text-[16px] block">delete</span>
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Equipment Section */}
                  {items.filter(i => i.category === 'equipment').length > 0 && (
                    <div>
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b-2 border-gray-300">
                        <span className="material-symbols-outlined text-gray-600">build</span>
                        <h3 className="font-black text-gray-800 text-lg uppercase tracking-wide">{t('equipment')}</h3>
                        <span className="ml-auto bg-gray-200 text-gray-700 text-xs font-bold px-2 py-0.5 rounded-full">{items.filter(i => i.category === 'equipment').length} {t('items')}</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead>
                            <tr className="bg-gray-100 text-gray-700 uppercase text-xs">
                              <th className="p-3 rounded-tl-lg">{t('item_name')}</th>
                              <th className="p-3">{t('quantity')}</th>
                              <th className="p-3">{t('expiry_date')}</th>
                              <th className="p-3 rounded-tr-lg">{t('actions')}</th>
                            </tr>
                          </thead>
                          <tbody>
                            {items.filter(i => i.category === 'equipment').map(item => {
                              const isExpired = item.expiry_date && new Date(item.expiry_date) < new Date();
                              const expiresSoon = item.expiry_date && new Date(item.expiry_date) < new Date(Date.now() + 30*24*60*60*1000) && !isExpired;
                              return (
                                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                                  <td className="p-3 font-bold text-gray-900">{item.item_name}</td>
                                  <td className="p-3 font-medium">{item.quantity} {item.unit}</td>
                                  <td className="p-3">
                                    {item.expiry_date ? (
                                      <span className={`flex items-center gap-1 ${isExpired ? 'text-red-600 font-bold' : expiresSoon ? 'text-orange-600 font-bold' : 'text-gray-600'}`}>
                                        {isExpired && <span className="material-symbols-outlined text-[14px]">warning</span>}
                                        {new Date(item.expiry_date).toLocaleDateString()}
                                      </span>
                                    ) : <span className="text-gray-400">-</span>}
                                  </td>
                                  <td className="p-3">
                                    <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700 bg-red-50 p-1.5 rounded-md hover:bg-red-100 transition-colors">
                                      <span className="material-symbols-outlined text-[16px] block">delete</span>
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
