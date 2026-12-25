export const isToolPart = (part) => part.type.startsWith('tool-') || part.type === 'dynamic-tool';
const toolName = (part) => (part.type === 'dynamic-tool' ? part.toolName : part.type.slice(5));

const TOOL_LABELS = {
  get_earth_pulse: 'checking vital signs',
  get_tsunami_alerts: 'checking tsunami alerts',
  get_global_temperature: 'taking temperature',
  get_sea_ice: 'checking polar ice caps',
  get_enso_status: 'sensing Pacific currents',
  get_greenhouse_gases: 'sampling greenhouse gases',
  get_co2_record: 'measuring CO2 at Mauna Loa',
  get_near_earth_objects: 'scanning nearby asteroids',
  get_river_flood_risk: 'checking river flow',
  search_earthquakes: 'listening for tremors',
  get_earthquake: 'inspecting quake detail',
  search_volcanic_activity: 'checking volcanoes',
  get_weather: 'feeling local weather',
  get_lightning_risk: 'sensing storm energy',
  search_weather_alerts: 'reading weather warnings',
  get_air_quality: 'sampling air quality',
  get_marine_conditions: 'feeling ocean swell',
  search_natural_events: 'scanning satellite events',
  search_disasters: 'checking disaster alerts',
  get_space_weather: 'sensing solar wind',
  get_ocean_temperature: 'dipping a toe in the ocean',
  get_sea_level: 'measuring sea level',
  get_ozone_hole: 'checking ozone layer',
  get_snow_cover: 'counting snowfields',
  get_earth_rotation: 'timing the spin',
  get_fireballs: 'looking for meteor hits',
  get_earth_photo: 'taking a selfie',
  get_wildlife_sightings: 'spotting wildlife',
};

export default function ToolCall({ part }) {
  const done = part.state === 'output-available';
  const failed = part.state === 'output-error';
  const name = toolName(part);
  const label = TOOL_LABELS[name] ?? name.replaceAll('_', ' ');

  return (
    <div className={`tool ${failed ? 'failed' : ''}`}>
      <span className={`dot ${done || failed ? '' : 'pulse'}`} />
      {label}
      <span className="status">{failed ? 'failed' : done ? 'done' : 'sensing…'}</span>
    </div>
  );
}
