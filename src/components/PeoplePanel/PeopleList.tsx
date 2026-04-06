import { useMeetZoneStore } from '../../context/MeetZoneContext';
import { PERSON_COLORS } from '../../lib/types';

export function PeopleList() {
  const people = useMeetZoneStore((s) => s.people);
  const removePerson = useMeetZoneStore((s) => s.removePerson);

  if (people.length === 0) {
    return (
      <p className="text-sm text-gray-400 italic text-center py-4">
        No people added yet. Add someone above to get started.
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {people.map((person, index) => {
        const colorIdx = index % PERSON_COLORS.length;
        return (
          <li
            key={person.id}
            className="flex items-center gap-3 p-2 rounded-lg bg-gray-50 group"
          >
            <div
              className="w-4 h-4 rounded-full flex-shrink-0"
              style={{ backgroundColor: PERSON_COLORS[colorIdx].border }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {person.name}
              </p>
              <p className="text-xs text-gray-500 truncate">{person.address}</p>
            </div>
            <button
              onClick={() => removePerson(person.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all text-lg leading-none"
              title="Remove"
            >
              &times;
            </button>
          </li>
        );
      })}
    </ul>
  );
}
