import { MapContainer } from './components/Map/MapContainer';
import { PersonForm } from './components/PeoplePanel/PersonForm';
import { PeopleList } from './components/PeoplePanel/PeopleList';
import { TimeSlider } from './components/Controls/TimeSlider';
import { ToleranceSlider } from './components/Controls/ToleranceSlider';
import { TravelModeToggle } from './components/Controls/TravelModeToggle';
import { OverlapInfo } from './components/Results/OverlapInfo';
import { useIsochrone } from './hooks/useIsochrone';
import { useOverlapZone } from './hooks/useOverlapZone';
import { useMeetZoneStore } from './context/MeetZoneContext';

function App() {
  useIsochrone();
  useOverlapZone();

  const isLoading = useMeetZoneStore((s) => s.isLoading);

  return (
    <div className="h-screen w-screen flex flex-col md:flex-row overflow-hidden bg-white">
      {/* Sidebar */}
      <aside className="w-full md:w-80 lg:w-96 flex-shrink-0 border-r border-gray-200 flex flex-col max-h-[40vh] md:max-h-full overflow-y-auto">
        {/* Header */}
        <div className="p-4 border-b border-gray-100">
          <h1 className="text-xl font-bold text-gray-900">
            MeetZone
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Find the fair meetup area for your group
          </p>
        </div>

        {/* Add Person */}
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Add People</h2>
          <PersonForm />
        </div>

        {/* People List */}
        <div className="p-4 border-b border-gray-100">
          <PeopleList />
        </div>

        {/* Controls */}
        <div className="p-4 space-y-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-700">Settings</h2>
          <TimeSlider />
          <ToleranceSlider />
          <TravelModeToggle />
        </div>

        {/* Results */}
        <div className="p-4">
          <OverlapInfo />
        </div>
      </aside>

      {/* Map */}
      <main className="flex-1 relative">
        <MapContainer />
        {isLoading && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-md text-sm text-emerald-600 font-medium">
            Computing isochrones...
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
