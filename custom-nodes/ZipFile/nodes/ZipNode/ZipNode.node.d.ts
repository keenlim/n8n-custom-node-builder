import { IExecuteFunctions, INodeTypeDescription, INodeType } from 'n8n-core';
import { INodeExecutionData } from 'n8n-workflow';
export declare class ZipNode implements INodeType {
    description: INodeTypeDescription;
    execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]>;
}
