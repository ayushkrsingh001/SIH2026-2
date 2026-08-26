import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

export const VaccinationList = ({ animalId, readOnly = false }: { animalId?: string, readOnly?: boolean }) => {
  const [vaccinations, setVaccinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVax = async () => {
      setLoading(true);
      setTimeout(() => {
        setVaccinations([
          { id: '1', vaccine_name: 'FMD', due_date: '2026-10-15', completed: false, animal: { tag_name: 'Animal 1', species: 'Cow' } },
          { id: '2', vaccine_name: 'HS', due_date: '2025-11-01', completed: true, animal: { tag_name: 'Animal 2', species: 'Goat' } },
        ]);
        setLoading(false);
      }, 500);
    };
    fetchVax();
  }, [animalId]);

  return (
    <div className="w-full flex flex-col gap-8">
      <div>
        <h2 className="text-3xl font-bold text-primary mb-2">Vaccination Schedule</h2>
        <p className="text-on-surface-variant">Track upcoming and completed vaccinations for your animals.</p>
      </div>
      
      {loading ? (
        <div className="p-8 text-center text-on-surface-variant">Loading schedules...</div>
      ) : vaccinations.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center text-on-surface-variant">
            No vaccination records found. Please register an animal first.
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-4">
          {vaccinations.map(v => (
            <Card key={v.id} className={v.completed ? 'opacity-70' : 'border-primary'}>
              <CardContent className="p-6 flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                  <h3 className="font-bold text-xl">{v.vaccine_name}</h3>
                  <p className="text-on-surface-variant">
                    Animal: <strong>{v.animal?.tag_name}</strong> ({v.animal?.species})
                  </p>
                  <p className="text-sm text-on-surface-variant mt-1 flex items-center gap-1">
                    <span className="material-symbols-outlined text-[16px]">calendar_today</span>
                    Due: {new Date(v.due_date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <Badge variant={v.completed ? 'outline' : 'default'} className="px-4 py-1 text-sm">
                    {v.completed ? 'COMPLETED' : 'UPCOMING'}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
