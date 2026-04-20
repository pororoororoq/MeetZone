import { useState, type FormEvent } from 'react';
import { useGeocoder } from '../../hooks/useGeocoder';
import { useMeetZoneStore } from '../../context/MeetZoneContext';

export function PersonForm() {
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const { geocode, isGeocoding, geocodeError } = useGeocoder();
  const addPerson = useMeetZoneStore((s) => s.addPerson);
  const peopleCount = useMeetZoneStore((s) => s.people.length);
  const mode = useMeetZoneStore((s) => s.mode);
  const addressPlaceholder =
    mode === 'matchmaker' ? 'e.g. Austin, TX or UCLA' : 'e.g. Falls Church, VA';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !address.trim()) return;

    const result = await geocode(address);
    if (result) {
      addPerson(name.trim(), result.placeName, result.coordinates);
      setName('');
      setAddress('');
    }
  };

  const isFull = peopleCount >= 6;

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Alice"
          disabled={isFull}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent disabled:bg-gray-100"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder={addressPlaceholder}
          disabled={isFull}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent disabled:bg-gray-100"
        />
      </div>
      {geocodeError && (
        <p className="text-red-500 text-xs">{geocodeError}</p>
      )}
      <button
        type="submit"
        disabled={isFull || isGeocoding || !name.trim() || !address.trim()}
        className="w-full py-2 px-4 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {isGeocoding ? 'Locating...' : isFull ? 'Max 6 people' : 'Add Person'}
      </button>
    </form>
  );
}
