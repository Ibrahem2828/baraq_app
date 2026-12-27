import fs from "fs";
import path from "path";
import ts from "typescript";
import { ui, uiFormat } from "../language";
import { useLanguage } from "../../store/language";

const root = path.resolve(process.cwd(), "src");
const arabic = /[\u0600-\u06ff]/u;

function files(directory: string): string[] {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === "__tests__" ? [] : files(file);
    return /\.(ts|tsx)$/.test(file) && !/\.test\.(ts|tsx)$/.test(file) ? [file] : [];
  });
}

it("covers literal Arabic ui keys in English and avoids untranslated JSX literals", () => {
  const languagePath = path.join(root, "config", "language.ts");
  const language = ts.createSourceFile(languagePath, fs.readFileSync(languagePath, "utf8"), ts.ScriptTarget.Latest, true);
  const keys = new Set<string>();
  const readDictionary = (node: ts.Node) => {
    if (ts.isVariableDeclaration(node) && node.name.getText(language) === "english" && node.initializer && ts.isObjectLiteralExpression(node.initializer)) {
      node.initializer.properties.forEach(property => {
        if (property.name && ts.isStringLiteral(property.name)) keys.add(property.name.text);
      });
    }
    ts.forEachChild(node, readDictionary);
  };
  readDictionary(language);
  expect(keys.size).toBeGreaterThan(0);

  const issues: string[] = [];
  for (const file of files(root)) {
    const source = ts.createSourceFile(file, fs.readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true,
      file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && ["ui", "uiFormat"].includes(node.expression.getText(source)) && node.arguments[0] && ts.isStringLiteral(node.arguments[0])) {
        const key = node.arguments[0].text;
        if (arabic.test(key) && !keys.has(key)) issues.push(`${file}: missing English for ${key}`);
      }
      if (ts.isJsxText(node) && arabic.test(node.text)) issues.push(`${file}: untranslated JSX text ${node.text.trim()}`);
      if (ts.isJsxAttribute(node) && node.initializer && ts.isStringLiteral(node.initializer) && arabic.test(node.initializer.text)) {
        issues.push(`${file}: untranslated ${node.name.getText(source)}`);
      }
      if (ts.isTemplateExpression(node)) {
        const literal = node.head.text + node.templateSpans.map(span => span.literal.text).join("");
        let parent: ts.Node | undefined = node.parent;
        while (parent && !ts.isJsxExpression(parent) && !ts.isSourceFile(parent)) parent = parent.parent;
        if (parent && ts.isJsxExpression(parent) && arabic.test(literal)) issues.push(`${file}: untranslated JSX template ${literal}`);
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  expect(issues).toEqual([]);
});

it("translates representative interface labels while preserving Arabic", () => {
  const previous = useLanguage.getState();
  try {
    useLanguage.setState({ language: "en", ready: true });
    expect(ui("المجلد اختياري")).toBe("Folder is optional");
    expect(ui("خطة اليوم")).toBe("Today's plan");
    expect(ui("هذه المساحة مؤرشفة حالياً")).toBe("This workspace is archived");
    expect(uiFormat("لديك {0} مجلدات و{1} مصادر محفوظة.", 2, 4)).toBe("You have 2 folders and 4 saved sources.");
    expect(uiFormat("مرحبًا {0}", "$& {0}")).toBe("Hello $& {0}");
    useLanguage.setState({ language: "ar", ready: true });
    expect(ui("خطة اليوم")).toBe("خطة اليوم");
  } finally {
    useLanguage.setState(previous);
  }
});
