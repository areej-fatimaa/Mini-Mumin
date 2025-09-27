# Standards

## Coding Standards

- Use PascalCase for global function/classes/exports/filenames.
- Use camelCase for local functions, local variables etc.
- Constants should be fully uppercase. for example PI, API_USERS.
- avoid using the any keyword. (You may use it sometimes, but not in function parameters, or function return types etc). An example where 'any' is acceptable is when fetching data from an API, you may use the 'any' keyword for the response (but cast it to whatever you were trying to fetch when returning the data from the function)
- nested Tailwind classes should be exported from the tailwind folder and imported using an importer to your files (to make sure changing themes is easy)
- Create a folder inside the components folder for your each type of component.
- Functions folder will contain functions that have to be repeated between components (for example, theme changer will be used by every component, therefore, it will be defined in this folder)

## PRs

- When working, create a new branch
- Do your work
- Run the Linter
- Pull the main branch
- Solve any merge conflicts
- push your branch
- Create a pull request on github
- wait for someone to review
  