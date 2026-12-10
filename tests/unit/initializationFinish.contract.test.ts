import { expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import ts from 'typescript'

it('keeps the health check critical but finishes setup before optional summary refresh', () => {
  const path = 'src/hooks/useInitializationFlow.ts'
  const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
  let body: ts.Block | undefined
  const visit = (node: ts.Node): void => {
    if (ts.isFunctionDeclaration(node) && node.name?.text === 'runInitializationFlow' && node.body) {
      body = node.body
    }
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === 'runInitializationFlow' && node.initializer) {
      const init = node.initializer
      if (ts.isArrowFunction(init) && ts.isBlock(init.body)) body = init.body
      else if (ts.isCallExpression(init) && init.arguments.length > 0) {
        const arg = init.arguments[0]
        if ((ts.isArrowFunction(arg) || ts.isFunctionExpression(arg)) && ts.isBlock(arg.body)) body = arg.body
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  const statements = body?.statements ?? []
  const isCall = (node: ts.Node, name: string) => ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === name
  const health = statements.findIndex(node => ts.isExpressionStatement(node) && ts.isAwaitExpression(node.expression) && isCall(node.expression.expression, 'loadOnboardingHealth'))
  const finish = statements.findIndex(node => ts.isExpressionStatement(node) && isCall(node.expression, 'setInitializationFlow') && node.getText(source).includes('running: false'))
  const summary = statements.findIndex(node => ts.isExpressionStatement(node) && ts.isVoidExpression(node.expression) && isCall(node.expression.expression, 'onCompleteSummaryRefresh'))
  expect(health).toBeGreaterThanOrEqual(0)
  expect(finish).toBeGreaterThan(health)
  expect(summary).toBeGreaterThan(finish)
  expect(statements.some(node => ts.isExpressionStatement(node) && ts.isAwaitExpression(node.expression) && isCall(node.expression.expression, 'onCompleteSummaryRefresh'))).toBe(false)
})
