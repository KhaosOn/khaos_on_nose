Movement endurance is done after local storage works for all of the text
Purchase lands is next

Triceraptors mother fuckerz

"Add the shared sidebar and topbar menu so the page matches the navigation and layout of all other pages."
"Add a 20-slot inventory grid styled and synced with the main inventory system, so items are shared and updated across all pages."
"Add a new menu page for [PageName] with the same sidebar, topbar, and servers section as the other main pages."


    Beer Sauce
    Bags (Fêta Cheese )
    My little windmill

## Rules

To prevent missing dynamic or runtime-injected UI elements in the future, follow these rules when reviewing or changing UI code:

- Always review the full logic of shared or global scripts (for example, `sidebar-shared.js`) for DOM manipulation, not just static HTML or keyword matches.
- Explicitly check for functions that create or inject elements (for example, `document.createElement`, `appendChild`, `insertAdjacentHTML`, assignments to `innerHTML`, or template rendering calls) in all relevant scripts.
- When a UI element appears in the app but is not present in static HTML files, immediately inspect all scripts that run on the page for possible dynamic injection.
- Prioritize direct code review of shared/menu/sidebar scripts when investigating global UI elements or missing components.

Following these rules ensures both static and dynamically injected UI components are discovered and handled consistently.

I will perform a more comprehensive scan of the workspace at the beginning of our sessions or before making key decisions. Do this by default 


<!--resources array--> array When a warehouse is built, the resources array for the tile must be updated so that one of the 5 slots is set to { type: 'warehouse', icon: '🏭' } (or similar), replacing the resource at the correct index.

