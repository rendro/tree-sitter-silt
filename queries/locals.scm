; Scopes
[
  (source_file)
  (fn_decl)
  (lambda)
  (block)
  (match_arm)
  (when_let)
  (loop_expression)
] @local.scope

; Definitions
(fn_decl name: (identifier) @local.definition)
(fn_parameter name: (identifier) @local.definition)
(let_decl pattern: (identifier_pattern (identifier) @local.definition))
(lambda_params (identifier_pattern (identifier) @local.definition))
(loop_binding name: (identifier) @local.definition)
(when_let pattern: (identifier_pattern (identifier) @local.definition))
(import_decl path: (module_path (identifier) @local.definition))
(import_decl alias: (identifier) @local.definition)

; References
(identifier) @local.reference
