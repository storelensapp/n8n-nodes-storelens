import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { executeOperations, type Operation, type ResourceRoute } from './transport';
import operations from './operations.json';
import routes from './routes.json';

export class Storelens implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Storelens',
		name: 'storelens',
		icon: {
			light: 'file:storelens.svg',
			dark: 'file:storelens.svg',
		},
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
		description:
			'Ecommerce competitor research: store spy reports, theme and app detector, price tracking and Shopify store leads',
		defaults: {
			name: 'Storelens',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'storelensOAuth2Api',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Account', value: 'account' },
					{ name: 'Alert', value: 'alert' },
					{ name: 'Lead', value: 'lead' },
					{ name: 'Store', value: 'store' },
					{ name: 'Tracked Store', value: 'trackedStore' },
				],
				default: 'store',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get',
						value: 'get_account',
						description: 'Get your plan, limits and usage',
						action: 'Get your account',
					},
				],
				default: 'get_account',
				displayOptions: { show: { resource: ['account'] } },
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get Many',
						value: 'get_alerts',
						description: 'Get price, launch and stock changes in your tracked stores',
						action: 'Get many alerts',
					},
				],
				default: 'get_alerts',
				displayOptions: { show: { resource: ['alert'] } },
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get Filters',
						value: 'get_lead_filters',
						description: 'Get the themes, apps, countries and niches you can search by',
						action: 'Get lead filters',
					},
					{
						name: 'Search',
						value: 'search_leads',
						description: 'Search Shopify stores by theme, app, country, niche and catalog size',
						action: 'Search leads',
					},
				],
				default: 'get_lead_filters',
				displayOptions: { show: { resource: ['lead'] } },
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Detect',
						value: 'detect_store',
						description: "Detect a store's Shopify theme, apps and tech stack",
						action: 'Detect a store',
					},
					{
						name: 'Get Ads',
						value: 'get_store_ads',
						description: 'Get the Meta ads a store runs now (uses one ad lookup)',
						action: 'Get store ads',
					},
					{
						name: 'Get Report',
						value: 'get_store_report',
						description:
							'Get a store spy report: catalog, launches, best sellers and price changes (uses one report)',
						action: 'Get a store report',
					},
					{
						name: 'Reveal Contacts',
						value: 'reveal_store_contacts',
						description:
							"Reveal a store owner's business contacts (uses one reveal, refunded on a miss)",
						action: 'Reveal store contacts',
					},
				],
				default: 'detect_store',
				displayOptions: { show: { resource: ['store'] } },
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get Many',
						value: 'list_tracked_stores',
						description: 'Get the stores you track for daily alerts',
						action: 'Get many tracked stores',
					},
					{
						name: 'Track',
						value: 'track_store',
						description: 'Start daily price, launch and stock tracking for a Shopify store',
						action: 'Track a store',
					},
					{
						name: 'Untrack',
						value: 'untrack_store',
						description: 'Stop tracking a store',
						action: 'Untrack a store',
					},
				],
				default: 'list_tracked_stores',
				displayOptions: { show: { resource: ['trackedStore'] } },
			},
			{
				displayName: 'Options',
				name: 'options_get_alerts',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { operation: ['get_alerts'], resource: ['alert'] } },
				options: [
					{
						displayName: 'Days',
						name: 'days',
						type: 'number',
						default: 7,
						typeOptions: { minValue: 1, maxValue: 30, numberPrecision: 0 },
						description: 'How many days back, 1 to 30',
					},
				],
			},
			{
				displayName: 'Options',
				name: 'options_search_leads',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { operation: ['search_leads'], resource: ['lead'] } },
				options: [
					{
						displayName: 'App',
						name: 'app',
						type: 'string',
						default: '',
						placeholder: 'klaviyo',
						description: 'App handle or name, for example klaviyo',
					},
					{
						displayName: 'Country Code',
						name: 'country',
						type: 'string',
						default: '',
						placeholder: 'US',
						description: 'Two-letter country code, for example US',
					},
					{
						displayName: 'Include Myshopify Domains',
						name: 'include_myshopify',
						type: 'boolean',
						default: false,
						description: 'Whether to also include stores without their own domain',
					},
					{
						displayName: 'Maximum Products',
						name: 'max_products',
						type: 'number',
						default: 0,
						typeOptions: { minValue: 0, numberPrecision: 0 },
						description: 'Maximum catalog size',
					},
					{
						displayName: 'Minimum Products',
						name: 'min_products',
						type: 'number',
						default: 0,
						typeOptions: { minValue: 0, numberPrecision: 0 },
						description: 'Minimum catalog size',
					},
					{
						displayName: 'Niche',
						name: 'category',
						type: 'string',
						default: '',
						description: 'Niche, as listed by Get Filters',
					},
					{
						displayName: 'Page',
						name: 'page',
						type: 'number',
						default: 0,
						typeOptions: { minValue: 0, numberPrecision: 0 },
						description: 'Page number, 50 rows each, starting at 0',
					},
					{
						displayName: 'Search Text',
						name: 'q',
						type: 'string',
						default: '',
						description: 'Words in the store name or domain',
					},
					{
						displayName: 'Sort By',
						name: 'sort',
						type: 'options',
						options: [
							{ name: 'Most Products', value: 'products' },
							{ name: 'Name', value: 'name' },
							{ name: 'Newest', value: 'newest' },
						],
						default: 'newest',
						description: 'Sort order',
					},
					{
						displayName: 'Theme',
						name: 'theme',
						type: 'string',
						default: '',
						placeholder: 'Dawn',
						description: 'Base theme name, for example Dawn',
					},
				],
			},
			{
				displayName: 'Store URL',
				name: 'detect_store__url',
				type: 'string',
				default: '',
				placeholder: 'allbirds.com',
				required: true,
				description: 'Store address, for example allbirds.com or https://www.allbirds.com/',
				displayOptions: { show: { operation: ['detect_store'], resource: ['store'] } },
			},
			{
				displayName: 'Options',
				name: 'options_detect_store',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { operation: ['detect_store'], resource: ['store'] } },
				options: [
					{
						displayName: 'Refresh Now',
						name: 'fresh',
						type: 'boolean',
						default: false,
						description:
							'Whether to read the store again now instead of using a scan from the last day (paid plans)',
					},
				],
			},
			{
				displayName: 'Store Domain',
				name: 'get_store_ads__domain',
				type: 'string',
				default: '',
				placeholder: 'allbirds.com',
				required: true,
				description: 'Store address, for example allbirds.com',
				displayOptions: { show: { operation: ['get_store_ads'], resource: ['store'] } },
			},
			{
				displayName: 'Store Domain',
				name: 'get_store_report__domain',
				type: 'string',
				default: '',
				placeholder: 'allbirds.com',
				required: true,
				description: 'Store address, for example allbirds.com',
				displayOptions: { show: { operation: ['get_store_report'], resource: ['store'] } },
			},
			{
				displayName: 'Options',
				name: 'options_get_store_report',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: { show: { operation: ['get_store_report'], resource: ['store'] } },
				options: [
					{
						displayName: 'Refresh Now',
						name: 'fresh',
						type: 'boolean',
						default: false,
						description:
							"Whether to refresh the catalog now instead of using today's snapshot (paid plans)",
					},
				],
			},
			{
				displayName: 'Store Domain',
				name: 'reveal_store_contacts__domain',
				type: 'string',
				default: '',
				placeholder: 'allbirds.com',
				required: true,
				description: 'Store address, for example allbirds.com',
				displayOptions: { show: { operation: ['reveal_store_contacts'], resource: ['store'] } },
			},
			{
				displayName: 'Store Domain',
				name: 'track_store__domain',
				type: 'string',
				default: '',
				placeholder: 'allbirds.com',
				required: true,
				description: 'Store address, for example allbirds.com',
				displayOptions: { show: { operation: ['track_store'], resource: ['trackedStore'] } },
			},
			{
				displayName: 'Store Domain',
				name: 'untrack_store__domain',
				type: 'string',
				default: '',
				placeholder: 'allbirds.com',
				required: true,
				description: 'Store address, for example allbirds.com',
				displayOptions: { show: { operation: ['untrack_store'], resource: ['trackedStore'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		return executeOperations(
			this,
			'https://storelensapp.com',
			'storelensOAuth2Api',
			operations as unknown as Operation[],
			routes as Record<string, ResourceRoute>,
		);
	}
}
