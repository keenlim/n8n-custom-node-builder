import { ICredentialType, INodeProperties } from 'n8n-workflow';
export declare class SlackSocketCredentialsApi implements ICredentialType {
    name: string;
    displayName: string;
    documentationUrl: string;
    icon: "file:./assets/slack-socket-mode.svg";
    properties: INodeProperties[];
}
