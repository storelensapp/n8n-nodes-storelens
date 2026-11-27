import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class StorelensOAuth2Api implements ICredentialType {
	name = 'storelensOAuth2Api';
	displayName = 'Storelens OAuth2 API';
	documentationUrl = 'https://github.com/storelensapp/n8n-nodes-storelens#authentication';
	icon = { light: 'file:storelens.svg', dark: 'file:storelens.svg' } as const;
	extends = ['oAuth2Api'];
	properties: INodeProperties[] = [
		{
			displayName: 'Use Dynamic Client Registration',
			name: 'useDynamicClientRegistration',
			type: 'hidden',
			default: true,
		},
		{
			displayName: 'Server URL',
			name: 'serverUrl',
			type: 'hidden',
			default: 'https://storelensapp.com/v1',
		},
		{
			displayName: 'Resource URL',
			name: 'resourceUrl',
			type: 'hidden',
			default: 'https://storelensapp.com/v1',
		},
	];
}
