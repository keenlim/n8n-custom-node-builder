import { ILoadOptionsFunctions, INodeListSearchResult, INodeType, INodeTypeDescription, ITriggerFunctions, ITriggerResponse } from 'n8n-workflow';
export declare class SlackSocketTrigger implements INodeType {
    description: INodeTypeDescription;
    methods: {
        listSearch: {
            channelSearch(this: ILoadOptionsFunctions): Promise<INodeListSearchResult>;
        };
    };
    trigger(this: ITriggerFunctions): Promise<ITriggerResponse>;
}
