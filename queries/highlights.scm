; Keywords
[
  "let"
  "fn"
  "type"
  "trait"
  "match"
  "when"
  "return"
  "pub"
  "mod"
  "import"
  "as"
  "else"
  "where"
  "loop"
  "for"
] @keyword

; Booleans
(boolean) @constant.builtin.boolean

; Numbers
(integer) @number
(float) @number

; Strings
(string) @string
(triple_string) @string
(escape_sequence) @string.escape
(string_content) @string

; Interpolation
(interpolation
  "{" @punctuation.special
  "}" @punctuation.special) @embedded

; Comments
(line_comment) @comment
(block_comment) @comment

; Types
(type_identifier) @type
(type_decl name: (type_identifier) @type.definition)
(trait_decl name: (type_identifier) @type.definition)
(variant name: (type_identifier) @constructor)
(constructor_pattern name: (type_identifier) @constructor)
(record_expression type: (type_identifier) @type)
(record_pattern type: (type_identifier) @type)

; Built-in constructors
((type_identifier) @constructor.builtin
 (#match? @constructor.builtin "^(Ok|Err|Some|None|Stop|Continue|Message|Closed|Empty)$"))

; Built-in types
((type_identifier) @type.builtin
 (#match? @type.builtin "^(Int|Float|String|Bool|List|Map|Set|Option|Result|Fn|Channel|Task)$"))

; Functions
(fn_decl name: (identifier) @function)
(call_expression
  function: (identifier) @function.call)
(call_expression
  function: (module_access name: (identifier) @function.call))
(method_call method: (identifier) @function.method.call)
(trailing_closure_call
  function: (identifier) @function.call)
(trailing_closure_call
  function: (module_access name: (identifier) @function.call))
(trailing_closure_call
  function: (method_call method: (identifier) @function.method.call))

; Built-in functions
((identifier) @function.builtin
 (#match? @function.builtin "^(print|println|panic)$"))

; Parameters
(fn_parameter name: (identifier) @variable.parameter)
(lambda_params (identifier_pattern (identifier) @variable.parameter))

; Module namespaces
(import_decl path: (module_path (identifier) @namespace))
(import_decl alias: (identifier) @namespace)
(module_access module: (identifier) @namespace)
(module_decl name: (identifier) @namespace)

; Fields
(field_access field: (identifier) @property)
(record_field name: (identifier) @property)
(record_field_init name: (identifier) @property)
(record_pattern_field name: (identifier) @property)
(map_entry key: (_) @property)

; Variables
(identifier) @variable

; Operators
[
  "+"
  "-"
  "*"
  "/"
  "%"
  "=="
  "!="
  "<"
  ">"
  "<="
  ">="
  "&&"
  "||"
  "!"
  "|>"
  "|"
  "?"
  "^"
  ".."
  "->"
  "="
] @operator

; Punctuation
[
  "("
  ")"
  "{"
  "}"
  "["
  "]"
  "#{"
] @punctuation.bracket

[
  ","
  ":"
  "."
] @punctuation.delimiter

; Special patterns
(wildcard_pattern) @variable.builtin
(pin_pattern "^" @operator)
(pin_expression "^" @operator)
(rest_pattern) @punctuation.special

; Error
(ERROR) @error
