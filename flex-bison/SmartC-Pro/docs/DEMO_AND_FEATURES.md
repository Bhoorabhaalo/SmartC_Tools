# SmartC Pro — Judge Demo and Feature Explanation

## Main value proposition
SmartC Pro makes compiler phases observable. Instead of showing only a final result, the dashboard lets a learner inspect the token stream, syntax tree, symbol table, intermediate representation, optimization output, target listing and diagnostics.

## Diagrammatic AST
After a successful compile, choose **AST Diagram** in the Compilation Inspector. Each card is an AST node. Its child cards are connected below it, illustrating the hierarchical parent-child structure produced by the parser. **AST Text** shows the compiler's original indented representation for comparison.

Example concept:

```text
Program
└── main
    ├── Declaration
    │   ├── Type: int
    │   └── Identifier: a
    ├── Assignment
    │   ├── Identifier: result
    │   └── Expression
    │       ├── Term
    │       └── +
    └── Return
```

The exact tree depends on the source program. This conceptual example is not a promise that every expression will have precisely these nodes.

## Feature tour
- Source editor: edit C-Lite source, choose examples, reset, copy or download the source.
- Compile & Visualize: sends source to the local Express API and receives compiler JSON.
- AST Diagram / AST Text: inspect the parser structure visually or as indented text.
- Tokens: view lexical units emitted by the scanner.
- Symbols: inspect identifiers and declared types tracked by the backend.
- TAC: inspect three-address intermediate instructions.
- Optimized: compare the backend's constant-folding output with TAC.
- Assembly: inspect illustrative pseudo target instructions.
- Output: inspect output notes produced by the backend.
- Diagnostics: review errors and warnings.
- Export Report: save the source and compiler response in JSON format.

## Suggested viva explanation
"Our project is SmartC Pro, an educational compiler studio for a restricted C-like language. The frontend is built using React and Vite. It communicates with an Express API, which invokes our C++17 compiler executable. The compiler performs lexical analysis, recursive-descent parsing, basic symbol tracking, TAC generation, a constant-folding pass and illustrative target listing generation. We added a diagrammatic AST view so the syntax hierarchy can be understood visually. The system is intended for compiler-design learning and demonstration, not as a production C compiler."
