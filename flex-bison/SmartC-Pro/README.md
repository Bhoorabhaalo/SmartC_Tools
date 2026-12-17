# SmartC Pro — Visual Compiler Intelligence Studio

SmartC Pro is an educational C-Lite compiler project with a React + Vite dashboard and a C++17 compiler engine. The upgraded interface is designed for demonstrations: it presents the compilation pipeline, a source editor with ready-made examples, a diagrammatic AST, token stream, symbol table, TAC, optimized TAC, pseudo-assembly, output notes, diagnostics, live counters and JSON report export.

## What's new in this UI release

- **AST Diagram:** converts the compiler's indented AST representation into a parent-child tree diagram. Also includes the original text AST tab.
- **Compiler Inspector:** dedicated tabs for Tokens, Symbols, TAC, Optimized code, Assembly, Output and Diagnostics.
- **Guided examples:** Arithmetic, Parentheses, Conditional and Variables programs can be loaded from the editor.
- **Presentation-ready dashboard:** refreshed dark visual theme, pipeline stages, live status, metric cards and responsive layout.
- **Export tools:** download source as `main.c`, copy source/AST, and export source + compiler response as a JSON analysis report.
- **Learning guide:** a built-in quick walkthrough for demonstrations.

## Project structure

- `frontend/` — React + Vite interface
- `backend/` — Express API and C++17 compiler
- `docs/` — project scope and viva guide

## Requirements (Windows 10/11)

1. Node.js 18+ and npm
2. GCC/G++ with C++17 support (MinGW-w64 recommended)
3. VS Code (recommended)

## Run the project

Open two VS Code terminals from the project folder.

**Terminal 1 — compile and start backend**

```bat
cd backend
npm install
g++ -std=c++17 -O2 src/compiler.cpp -o smartc-compiler.exe
npm run dev
```

Keep this terminal open. Backend API: `http://localhost:4000`.

**Terminal 2 — start frontend**

```bat
cd frontend
npm install
npm run dev
```

Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Suggested judge demonstration (2–3 minutes)

1. Start with the Arithmetic example and click **Compile & Visualize**.
2. Open **AST Diagram**. Explain that each box is a node and the connecting branches show parent-child relationships in the syntax structure.
3. Open **Tokens** to show lexical analysis and **Symbols** to show declared identifiers and their types.
4. Open **TAC**, then **Optimized**. Explain the intermediate representation and the constant-folding optimization pass.
5. Open **Assembly** to show the illustrative target listing, then **Diagnostics** to show the compiler feedback panel.
6. Change to the Conditional example to show the parser handling a basic `if` statement.
7. Export the JSON report to preserve the source and compiler response for review.

## Supported C-Lite subset

- `int main() { ... }`
- `int`, `float`, `char` declarations
- assignments and arithmetic `+ - * /`
- parentheses and numeric / identifier expressions
- `print(expression);`, `return expression;`
- basic `if (expression relational-op expression) { ... }`
- relational operators `> < == != >= <=`
- single-line `//` comments

## Academic scope and honest limitations

This is an educational compiler for a deliberately small C-like language, **not a full ISO C compiler**. The C++ backend currently provides tokenization, a recursive-descent syntax structure, a basic symbol table, three-address code, a simple constant-folding pass and illustrative pseudo target instructions. The AST diagram visualizes the AST text emitted by the existing parser; it does not independently parse C source in the browser. The target listing is not native machine code, and the `Output` tab displays backend output notes rather than running a complete executable. Semantic checks are introductory, not a complete type/scope checker. These boundaries should be stated clearly during the viva.

## Troubleshooting

- `g++ is not recognized`: add the MinGW `bin` folder to PATH and reopen the terminal.
- `Compiler executable not found`: rebuild the executable from the `backend` folder using the command above.
- Frontend cannot connect: ensure the backend is running on port 4000.
- Port already in use: stop the other process or update the backend port and frontend API URL consistently.
