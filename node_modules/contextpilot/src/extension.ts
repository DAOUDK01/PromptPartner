import * as vscode from 'vscode';
import { 
  optimizePrompt, 
  scanForSensitiveData, 
  maskSensitiveData,
  compressContext,
  humanizeText
} from '@promptious/core';

export function activate(context: vscode.ExtensionContext) {
  console.log('Promptious is now active!');

  // Optimize Prompt command
  let optimizePromptCmd = vscode.commands.registerCommand(
    'promptious.optimizePrompt',
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showErrorMessage('No active editor!');
        return;
      }

      const document = editor.document;
      const selection = editor.selection;
      const text = document.getText(selection);

      if (!text) {
        vscode.window.showWarningMessage('Please select some text to optimize!');
        return;
      }

      const mode = await vscode.window.showQuickPick(
        ['light', 'balanced', 'aggressive'],
        { placeHolder: 'Select optimization mode' }
      ) as 'light' | 'balanced' | 'aggressive';

      if (!mode) return;

      const result = optimizePrompt(text, mode);
      editor.edit(editBuilder => {
        editBuilder.replace(selection, result.optimized);
      });

      vscode.window.showInformationMessage(
        `Optimized! Saved ${result.savingsPercent}% tokens (${result.originalTokens} → ${result.optimizedTokens})`
      );
    }
  );

  // Scan Sensitive Data command
  let scanSensitiveDataCmd = vscode.commands.registerCommand(
    'promptious.scanSensitiveData',
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showErrorMessage('No active editor!');
        return;
      }

      const text = editor.document.getText();
      const scanResult = scanForSensitiveData(text);

      if (!scanResult.hasSensitiveData) {
        vscode.window.showInformationMessage('No sensitive data found!');
        return;
      }

      const action = await vscode.window.showQuickPick(
        ['Mask Sensitive Data', 'Show Details', 'Ignore'],
        { placeHolder: 'Sensitive data found! What would you like to do?' }
      );

      if (action === 'Mask Sensitive Data') {
        const masked = maskSensitiveData(text, scanResult);
        editor.edit(editBuilder => {
          const fullRange = new vscode.Range(
            editor.document.positionAt(0),
            editor.document.positionAt(text.length)
          );
          editBuilder.replace(fullRange, masked);
        });
        vscode.window.showInformationMessage('Sensitive data masked!');
      } else if (action === 'Show Details') {
        vscode.window.showWarningMessage(
          `Found ${scanResult.items.length} sensitive items. Highest risk: ${scanResult.riskLevel}`
        );
      }
    }
  );

  // Compress Context command
  let compressContextCmd = vscode.commands.registerCommand(
    'promptious.compressContext',
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showErrorMessage('No active editor!');
        return;
      }

      const document = editor.document;
      const selection = editor.selection;
      const text = document.getText(selection);

      if (!text) {
        vscode.window.showWarningMessage('Please select some text to compress!');
        return;
      }

      const mode = await vscode.window.showQuickPick(
        ['light', 'balanced', 'aggressive'],
        { placeHolder: 'Select compression mode' }
      ) as 'light' | 'balanced' | 'aggressive';

      if (!mode) return;

      const result = compressContext(text, mode);
      editor.edit(editBuilder => {
        editBuilder.replace(selection, result.compressed);
      });

      vscode.window.showInformationMessage(
        `Compressed! Reduced by ${result.compressionPercent}% tokens (${result.originalTokens} → ${result.compressedTokens})`
      );
    }
  );

  // Humanize Text command
  let humanizeTextCmd = vscode.commands.registerCommand(
    'promptious.humanizeText',
    async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) {
        vscode.window.showErrorMessage('No active editor!');
        return;
      }

      const document = editor.document;
      const selection = editor.selection;
      const text = document.getText(selection);

      if (!text) {
        vscode.window.showWarningMessage('Please select some text to humanize!');
        return;
      }

      const mode = await vscode.window.showQuickPick(
        ['academic', 'student', 'professional', 'research', 'business', 'blog'],
        { placeHolder: 'Select humanization mode' }
      ) as 'academic' | 'student' | 'professional' | 'research' | 'business' | 'blog';

      if (!mode) return;

      const result = humanizeText(text, mode);
      editor.edit(editBuilder => {
        editBuilder.replace(selection, result.humanized);
      });

      vscode.window.showInformationMessage('Text humanized successfully!');
    }
  );

  context.subscriptions.push(optimizePromptCmd);
  context.subscriptions.push(scanSensitiveDataCmd);
  context.subscriptions.push(compressContextCmd);
  context.subscriptions.push(humanizeTextCmd);
}

export function deactivate() {}
