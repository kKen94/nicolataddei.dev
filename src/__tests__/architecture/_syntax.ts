import ts from 'typescript';

import { readSource } from './_files.ts';

/**
 * Parses a file, so a declaration written in a comment or in a string is not one.
 *
 * @param file The file, relative to the repository root.
 * @returns Its syntax tree.
 */
export const parse = (file: string): ts.SourceFile =>
  ts.createSourceFile(file, readSource(file), ts.ScriptTarget.Latest, true);

/**
 * What a file imports or re-exports, static or dynamic, types included.
 *
 * @param file The file, relative to the repository root.
 * @returns The specifiers, in the order they appear.
 */
export const importsOf = (file: string): string[] =>
  ts.preProcessFile(readSource(file), true, true).importedFiles.map(({ fileName }) => fileName);

/** Whether an expression is a function, through parentheses and `satisfies`. */
const isFunction = (node: ts.Expression | undefined): boolean => {
  let inner = node;
  while (inner && (ts.isParenthesizedExpression(inner) || ts.isSatisfiesExpression(inner))) {
    inner = inner.expression;
  }
  return inner !== undefined && (ts.isArrowFunction(inner) || ts.isFunctionExpression(inner));
};

/** What a name declared at the top of a file is. */
export type Kind = 'type' | 'class' | 'function' | 'value';

/** A name declared at the top of a file. */
export interface Declaration {
  readonly name: string;
  readonly kind: Kind;
  readonly exported: boolean;
}

/**
 * The names a file declares at its top.
 *
 * @param file The file, relative to the repository root.
 * @returns Each name, with its kind and whether the file exports it.
 */
export const declarationsOf = (file: string): Declaration[] =>
  parse(file).statements.flatMap((statement): Declaration[] => {
    const exported =
      ts.canHaveModifiers(statement) &&
      (ts.getModifiers(statement) ?? []).some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword);
    if (
      ts.isInterfaceDeclaration(statement) ||
      ts.isTypeAliasDeclaration(statement) ||
      ts.isEnumDeclaration(statement)
    ) {
      return [{ name: statement.name.text, kind: 'type', exported }];
    }
    if (ts.isClassDeclaration(statement) || ts.isFunctionDeclaration(statement)) {
      const kind = ts.isClassDeclaration(statement) ? 'class' : 'function';
      return [{ name: statement.name?.text ?? 'no name', kind, exported }];
    }
    if (ts.isVariableStatement(statement)) {
      return statement.declarationList.declarations.map(({ name, initializer }) => ({
        name: name.getText(),
        kind: isFunction(initializer) ? 'function' : 'value',
        exported,
      }));
    }
    return [];
  });
