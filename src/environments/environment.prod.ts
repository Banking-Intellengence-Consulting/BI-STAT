import packageInfo from '../../package.json';

const REPORTING_BASE_URL = 'http://localhost:8080'
const MESSAGE_SERVICE_URL = 'http://localhost:8080'


export const environment = {
  production      : false,
  version         : packageInfo.version,
  appName         : 'ibwise-frontend',
  envName         : 'prod',
  defaultLanguage : 'en',
  reportingBaseUrl      : REPORTING_BASE_URL,
  messageService: MESSAGE_SERVICE_URL
};