'use strict';

const vscode = require('vscode');

const MAX_DETECTION_FILE_SIZE = 2 * 1024 * 1024;
const LEGACY_ENCODING = 'gb2312';
const CJK_PATTERN = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;

function decodeStrict(bytes, encoding) {
	try {
		return new TextDecoder(encoding, { fatal: true }).decode(bytes);
	} catch {
		return undefined;
	}
}

function detectLegacyChineseEncoding(bytes) {
	if (!bytes || bytes.length === 0) {
		return undefined;
	}

	const hasUtf8Bom = bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf;
	const hasUtf16Bom = bytes.length >= 2
		&& ((bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff));
	if (hasUtf8Bom || hasUtf16Bom) {
		return undefined;
	}

	if (decodeStrict(bytes, 'utf-8') !== undefined) {
		return undefined;
	}

	const decoded = decodeStrict(bytes, 'gbk');
	if (decoded === undefined || !CJK_PATTERN.test(decoded)) {
		return undefined;
	}

	return LEGACY_ENCODING;
}

function isSyntecDocument(document) {
	return document.uri.scheme === 'file' && document.languageId === 'syntec';
}

async function readFileBytes(uri) {
	const stat = await vscode.workspace.fs.stat(uri);
	if (!stat.size || stat.size > MAX_DETECTION_FILE_SIZE) {
		return undefined;
	}

	return vscode.workspace.fs.readFile(uri);
}

async function fixDocumentEncoding(document) {
	if (!isSyntecDocument(document) || document.encoding !== 'utf8' || document.isDirty) {
		return;
	}

	const bytes = await readFileBytes(document.uri);
	const encoding = detectLegacyChineseEncoding(bytes);
	if (!encoding) {
		return;
	}

	const current = vscode.workspace.textDocuments.find(
		candidate => candidate.uri.toString() === document.uri.toString()
	);
	if (!current || !isSyntecDocument(current) || current.encoding !== 'utf8' || current.isDirty) {
		return;
	}

	await vscode.workspace.openTextDocument(current.uri, { encoding });
}

function activate(context) {
	const pending = new Set();

	const schedule = document => {
		const key = document.uri.toString();
		if (pending.has(key)) {
			return;
		}

		pending.add(key);
		fixDocumentEncoding(document)
			.catch(() => undefined)
			.finally(() => pending.delete(key));
	};

	context.subscriptions.push(vscode.workspace.onDidOpenTextDocument(schedule));
	for (const document of vscode.workspace.textDocuments) {
		schedule(document);
	}
}

function deactivate() {}

module.exports = {
	activate,
	deactivate,
	detectLegacyChineseEncoding
};
