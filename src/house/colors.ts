// The house's colours at noon. The sky tints them through the day (sky.ts).
// Names are walls and big surfaces; hex keys recolour the objects in models.ts.
export const INK = "#2a2d42"
const C: Record<string, string> = {
  hall: "#f8dc98", hallF: "#fbf1d8", office: "#c5d6f6", officeF: "#e9effb", workshop: "#f4bfa6", workshopF: "#dfb08f", archive: "#cfc2f0", archiveF: "#f3efff", grave: "#56766a", graveF: "#86a68c",
  shell: "#ffffff", under: "#9397b3", roof: "#5f7fc2", earth: "#cdbfb6", stone: "#b9a89e", grass: "#a9c79d", tree: "#8fb58a",
  sun: "#ffd257", sunRay: "#ffb648", moon: "#9fa9d3", crater: "#838ec0",
  "#ffc13b": "#f2c768", "#ffd97a": "#f8e0a4", "#f0714d": "#e0876a", "#58c4bf": "#86b3cf", "#d8413f": "#cf6b62", "#e2483d": "#d97264", "#8fc457": "#a5c383", "#8fe08a": "#a4d1a2", "#8d7fd6": "#9384cf", "#b3a8e6": "#c1b5ea", "#ff9ec4": "#f3bccb",
  "#9c6740": "#c4906f", "#a9cfc4": "#cbd9f3", "#cdb98c": "#e6d5a8", "#8a5a3c": "#a17a62", "#d9a066": "#dcb48c", "#e8b87c": "#e8c7a2", "#f7d79a": "#f4dfb6", "#f7e3b5": "#ffffff", "#e8a31c": "#dba94a", "#2b2646": "#3a3e58", "#3a3558": "#3f435c", "#4d4773": "#555a78",
}
export const paint = (c: string) => C[c] ?? c
