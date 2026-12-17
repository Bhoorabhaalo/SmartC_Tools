# SmartC Pro — Project Scope and Viva Notes

## Suggested title
**SmartC Pro: An Interactive C-Lite Compiler with Syntax Tree, Intermediate Code Generation and Code Optimization**

## Abstract
SmartC Pro is an educational compiler studio that demonstrates the transformation of a restricted C-like source program through selected compiler phases. A React-based interface communicates with a C++17 compiler engine through an Express API. The engine performs lexical scanning, recursive-descent syntax analysis, basic symbol collection, abstract syntax-tree construction, three-address-code generation and a constant-folding optimization pass. The interface presents tokens, syntax structure, identifiers, intermediate code, optimized code and diagnostics in separate views.

## Objectives
- Demonstrate how source characters are grouped into tokens.
- Validate a restricted grammar using recursive-descent parsing.
- Construct a tree-shaped representation of parsed statements and expressions.
- Collect declared identifiers and their declared types.
- Generate three-address intermediate instructions.
- Demonstrate constant folding on arithmetic instructions containing numeric constants.
- Present compiler stages in an interactive educational dashboard.

## Architecture
1. React frontend accepts source code.
2. Express API receives source code and starts the C++ compiler process.
3. C++ lexical scanner produces tokens with line and column positions.
4. Recursive-descent parser checks the supported grammar and builds tree nodes.
5. Compiler records declarations and emits TAC during parsing.
6. Optimization pass folds simple constant-only arithmetic TAC instructions.
7. API returns JSON containing tokens, AST text, symbols, diagnostics, TAC, optimized TAC and illustrative target instructions.
8. React renders the result in phase tabs.

## Compiler concepts demonstrated
- Lexical analysis and token classification
- Syntax analysis / recursive-descent parsing
- Abstract syntax tree representation
- Symbol table basics
- Intermediate representation (three-address code)
- Local constant folding
- Error and warning diagnostics

## Current limitations / future work
- The grammar is a small C-Lite subset, not full C.
- Current parser is recursive descent; it is not a table-driven LL(1) parser.
- Semantic analysis is introductory; complete type checking, scope handling and undeclared-use validation need expansion.
- Optimization currently performs basic constant folding only; it is not a full optimization suite.
- Target output is pseudo assembly, not executable native machine code.
- A real bytecode virtual machine, control-flow graph, FIRST/FOLLOW and LL(1) table generator, stronger semantic analysis, and source-mapped diagnostics are suitable future extensions.

## Demo flow
1. Open the sample program and explain the source editor.
2. Click Compile & Visualize.
3. Show token categories and source positions.
4. Show the AST and explain expression precedence (`*` before `+`).
5. Show the symbol table.
6. Compare TAC with optimized TAC.
7. Show the pseudo target listing.
8. Remove a semicolon to demonstrate syntax diagnostics.

## Viva questions
**Q. What is lexical analysis?**  
It is the first compiler phase. It scans source characters and groups them into tokens such as keywords, identifiers, numbers, operators and delimiters.

**Q. What is recursive-descent parsing?**  
It is a top-down parsing technique in which grammar constructs are implemented as functions that call one another.

**Q. What is an AST?**  
An Abstract Syntax Tree represents the logical structure of a program while omitting unnecessary grammar details.

**Q. What is a symbol table?**  
A compiler data structure that stores information about identifiers, such as their names, types and scope-related attributes.

**Q. What is three-address code?**  
An intermediate representation where each instruction performs a simple operation, generally with at most three addresses.

**Q. What is constant folding?**  
A compiler optimization that evaluates constant expressions at compile time, such as replacing `4 * 5` with `20`.

**Q. Does SmartC Pro compile full C?**  
No. It supports a deliberately restricted C-Lite grammar for teaching selected compiler concepts.
