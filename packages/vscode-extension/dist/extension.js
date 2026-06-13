"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const core_1 = require("@contextpilot/core");
function activate(context) {
    console.log('ContextPilot is now active!');
    // Optimize Prompt command
    let optimizePromptCmd = vscode.commands.registerCommand('contextpilot.optimizePrompt', async () => {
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
        const result = (0, core_1.optimizePrompt)(text, 'balanced');
        editor.edit(editBuilder => {
            editBuilder.replace(selection, result.optimized);
        });
        vscode.window.showInformationMessage(`Optimized! Saved ${result.savingsPercent}% tokens (${result.originalTokens} → ${result.optimizedTokens})`);
    });
    // Scan Sensitive Data command
    let scanSensitiveDataCmd = vscode.commands.registerCommand('contextpilot.scanSensitiveData', async () => {
        const editor = vscode.window.activeTextEditor;
        if (!editor) {
            vscode.window.showErrorMessage('No active editor!');
            return;
        }
        const text = editor.document.getText();
        const scanResult = (0, core_1.scanForSensitiveData)(text);
        if (!scanResult.hasSensitiveData) {
            vscode.window.showInformationMessage('No sensitive data found!');
            return;
        }
        const action = await vscode.window.showQuickPick(['Mask Sensitive Data', 'Show Details', 'Ignore'], { placeHolder: 'Sensitive data found! What would you like to do?' });
        if (action === 'Mask Sensitive Data') {
            const masked = (0, core_1.maskSensitiveData)(text, scanResult);
            editor.edit(editBuilder => {
                const fullRange = new vscode.Range(editor.document.positionAt(0), editor.document.positionAt(text.length));
                editBuilder.replace(fullRange, masked);
            });
            vscode.window.showInformationMessage('Sensitive data masked!');
        }
        else if (action === 'Show Details') {
            vscode.window.showWarningMessage(`Found ${scanResult.items.length} sensitive items. Highest risk: ${scanResult.riskLevel}`);
        }
    });
    context.subscriptions.push(optimizePromptCmd);
    context.subscriptions.push(scanSensitiveDataCmd);
}
function deactivate() { }
//# sourceMappingURL=extension.js.map