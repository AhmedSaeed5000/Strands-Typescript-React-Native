// ADDED: stand-in for getWeatherImpl, which no page defines (the Sub-agents Code tab imports it from
// "./lib/tool-impls", never shown). Returns `temperature`, the field the page's WeatherCard parses.
export function getWeatherImpl(location: string) {
  return { location, temperature: 18, conditions: "Partly cloudy" };
}
