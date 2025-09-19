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
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ZipNode = void 0;
const n8n_workflow_1 = require("n8n-workflow");
const archiver_1 = __importDefault(require("archiver"));
const archiver_zip_encrypted_1 = __importDefault(require("archiver-zip-encrypted"));
const buffer_1 = require("buffer");
const ZipNodeDescription_1 = require("./ZipNodeDescription");
archiver_1.default.registerFormat('zip-encrypted', archiver_zip_encrypted_1.default);
class ZipNode {
    constructor() {
        this.description = {
            displayName: 'Base64 Zip Processor',
            name: 'zipNode',
            icon: 'file:ZipNode.svg',
            group: ['transform'],
            version: 1,
            description: 'Compress or extract zip files',
            defaults: {
                name: 'Base64 Zip Processor',
            },
            inputs: ['main'],
            outputs: ['main'],
            properties: ZipNodeDescription_1.ZipNodeDescription,
        };
    }
    async execute() {
        const operation = this.getNodeParameter('operation', 0);
        const fileBuffer = Buffer.from(this.getNodeParameter('fileBuffer', 0), 'base64');
        const fileName = (operation === 'zip') ? this.getNodeParameter('fileName', 0) : '';
        const password = this.getNodeParameter('password', 0);
        const createEncryptedArchive = async (name, password, buffer) => {
            const useEncryption = !!password;
            const archive = useEncryption
                ? archiver_1.default.create('zip-encrypted', { zlib: { level: 8 }, encryptionMethod: 'aes256', password })
                : (0, archiver_1.default)('zip', { zlib: { level: 8 } });
            const fileName = !name ? 'output' : name;
            archive.append(buffer, { name });
            await archive.finalize();
            const finalBuffer = Buffer.concat(await archiveToBuffer(archive));
            return {
                json: {},
                binary: {
                    data: {
                        mimeType: 'application/zip',
                        fileName: `${fileName}.zip`,
                        data: finalBuffer.toString('base64')
                    }
                }
            };
        };
        const extractArchive = async (buffer, password) => {
            const files = [];
            const { configure, BlobReader, ZipReader, Uint8ArrayWriter } = await Promise.resolve().then(() => __importStar(require('@zip.js/zip.js')));
            configure({ useWebWorkers: false });
            const reader = new ZipReader(new BlobReader(new buffer_1.Blob([buffer])));
            const entries = await reader.getEntries();
            for (const entry of entries) {
                if (entry.encrypted && !password) {
                    throw new n8n_workflow_1.NodeOperationError(this.getNode(), `Entry '${entry.filename}' is password protected`);
                }
                const entryData = await entry.getData(new Uint8ArrayWriter(), {
                    password: password || undefined,
                });
                files.push({
                    name: entry.filename,
                    data: Buffer.from(entryData).toString('base64'),
                });
            }
            await reader.close();
            return files;
        };
        if (operation === 'zip') {
            const zippedData = await createEncryptedArchive(fileName, password, fileBuffer);
            return [[zippedData]];
        }
        else if (operation === 'unzip') {
            const unzippedFiles = await extractArchive(fileBuffer, password);
            return [[{ json: { files: unzippedFiles } }]];
        }
        throw new n8n_workflow_1.NodeOperationError(this.getNode(), 'Invalid operation');
    }
}
exports.ZipNode = ZipNode;
async function archiveToBuffer(archive) {
    const chunks = [];
    archive.on('data', (chunk) => chunks.push(chunk));
    await new Promise((resolve) => archive.on('end', resolve));
    return chunks;
}
//# sourceMappingURL=ZipNode.node.js.map