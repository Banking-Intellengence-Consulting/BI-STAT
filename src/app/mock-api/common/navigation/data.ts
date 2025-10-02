/* eslint-disable */
import { FuseNavigationItem } from '@fuse/components/navigation';

export const defaultNavigation: FuseNavigationItem[] = [

    {
        id: 'dashboard',
        title: 'Dashboard',
        type: 'basic',
        icon: 'heroicons_outline:chart-pie',
        link:'/dashboard'
    },  

     {
        id: 'messages_read',
        title: 'Read Messages',
        type: 'collapsable',
        icon: 'heroicons_outline:user-group',
        children: [
            {
                id: 'messages_read.mt',
                title: 'MT',
                type: 'basic',
                link: '/messages_read/mt',
            },
            {
                id: 'messages_read.mx',
                title: 'MX',
                type: 'basic',
                link: '/messages_read/mx',
            },
       
        ],
    }, 

  /*  {
        id: 'message_processing',
        title: 'Message Processing',
        // subtitle: 'Unique reporting designs',
        type: 'collapsable',
        icon: 'heroicons_outline:envelope',
        children: [
            {
                id: 'message_processing.mt_messages',
                title: 'MT Messages',
                type: 'collapsable',
                icon: 'heroicons_outline:clipboard-document-check',
                children: [
                    {
                        id: 'message_processing.mt_messages.creating_mt',
                        title: 'Creating MT',
                        type: 'basic',
                        link: '/message-processing/mt/creation',
                    },
                    {
                        id: 'message_processing.mt_messages.modify_mt',
                        title: 'Modify MT',
                        type: 'basic',
                        link: '/message-processing/mt/modify',
                    },
                    {
                        id: 'message_processing.mt_messages.approve_center_mt',
                        title: 'Approve Center MT',
                        type: 'basic',
                        link: '/message-processing/mt/approve',
                    },
                ],
            },
            {
                id: 'message_processing.mx_messages',
                title: 'MX Messages',
                type: 'collapsable',
                icon: 'heroicons_outline:clipboard-document-check',
                children: [
                    {
                        id: 'message_processing.mx_messages.creating_mx',
                        title: 'Creating MX',
                        type: 'basic',
                        link: '/message-processing/mx/creating',
                    },
                    {
                        id: 'message_processing.mx_messages.modify_mx',
                        title: 'Modify MX',
                        type: 'basic',
                        link: '/message-processing/mx/modify',
                    },
                    {
                        id: 'message_processing.mx_messages.approve_mx',
                        title: 'Approve MX',
                        type: 'basic',
                        link: '/message-processing/mx/approve',
                    },
                ],
            },
        ],
    }, */  
      {
        id: 'reportings',
        title: 'Reporting',
        type: 'collapsable',
        icon: 'heroicons_outline:chart-bar',
        children: [
            {
                id: 'reportings.financial_institution_transfers',
                title: 'Financial Institution Transfers',
                type: 'basic',
                link: '/reportings/reporting/financial-institution-transfers',
            },
            {
                id: 'reporting.foreign_exchange',
                title: 'Foreign Exchange',
                type: 'basic',
                link: '/reportings/reporting/foreign-exchange',
            },
            {
                id: 'reporting.fixed_loan_deposit_confirmation',
                title: 'Fixed Loan and Deposit Confirmation',
                type: 'basic',
                link: '/reportings/reporting/fixed-loan-deposit-confirmation',
            },
            {
                id: 'reporting.letter_of_credit',
                title: 'Letter of Credit',
                type: 'basic',
                link: '/reportings/reporting/letter-of-credit',
            },
        ],
    },   
    /*  {
        id: 'directory',
        title: 'Directory',
        type: 'collapsable',
        icon: 'heroicons_outline:folder',
        children: [
            {
                id: 'directory.mt',
                title: 'MT',
                type: 'collapsable',
                children: [
                    {
                        id: 'directory.mt.received_mt',
                        title: 'Received MT',
                        type: 'basic',
                        link: '/directory/mt/received',
                    },
                    {
                        id: 'directory.mt.converted_mt',
                        title: 'Converted MT',
                        type: 'basic',
                        link: '/directory/mt/converted',
                    },
                    {
                        id: 'directory.mt.sent_mt',
                        title: 'Sent MT',
                        type: 'basic',
                        link: '/directory/mt/sent',
                    },
                    {
                        id: 'directory.mt.nak_mt',
                        title: 'NAK MT',
                        type: 'basic',
                        link: '/directory/mt/nak',
                    },
                ],
            },
            {
                id: 'directory.mx',
                title: 'MX',
                type: 'collapsable',
                children: [
                    {
                        id: 'directory.mx.received_mx',
                        title: 'Received MX',
                        type: 'basic',
                        link: '/directory/mx/received',
                    },
                    {
                        id: 'directory.mx.sent_mx',
                        title: 'Sent MX',
                        type: 'basic',
                        link: '/directory/mx/sent',
                    },
                ],
            },
        ],
    },  */
 /*    {
        id: 'translations',
        title: 'Translations',
        type: 'basic',
        icon: 'heroicons_outline:sparkles',
        link: '/translations',
    },  */
    {
        id: 'user_management',
        title: 'User Management',
        type: 'collapsable',
        icon: 'heroicons_outline:user-group',
        children: [
            {
                id: 'user_management.manage_users',
                title: 'Manage Users',
                type: 'basic',
                link: '/user-management/manage-users',
            },
            {
                id: 'user_management.approve_users',
                title: 'Approve Users',
                type: 'basic',
                link: '/user-management/approve-users',
            },
            {
                id: 'user_management.approve_permissions',
                title: 'Approve Permissions',
                type: 'basic',
                link: '/user-management/approve-permissions',
            },
        ],
    },
    {
        id: 'audit_logs',
        title: 'Audit Logs',
        type: 'basic',
        icon: 'heroicons_outline:arrow-path-rounded-square',
        link: '/audit_logs',
    },

    {
        id: 'settings',
        title: 'Settings',
        type: 'basic',
        icon: 'heroicons_outline:cog',
        link: '/settings',
    },
    {
        id: 'logout',
        title: 'Logout',
        type: 'basic',
        icon: 'heroicons_outline:lock-closed',
        link: '/logout',
    },
  
 
   
   
   
  
   
  
];
export const compactNavigation: FuseNavigationItem[] = [
    {
        id: 'message_processing',
        title: 'Message Processing',
        type: 'collapsable',
        icon: 'heroicons_outline:envelope',
        children: [
            {
                id: 'message_processing.mt_messages',
                title: 'MT Messages',
                type: 'collapsable',
                icon: 'heroicons_outline:clipboard-document-check',
                children: [
                    {
                        id: 'message_processing.mt_messages.creating_mt',
                        title: 'Creating MT',
                        type: 'basic',
                        link: '/message-processing/mt/creation',
                    },
                    {
                        id: 'message_processing.mt_messages.modify_mt',
                        title: 'Modify MT',
                        type: 'basic',
                        link: '/message-processing/mt/modify',
                    },
                    {
                        id: 'message_processing.mt_messages.approve_center_mt',
                        title: 'Approve Center MT',
                        type: 'basic',
                        link: '/message-processing/mt/approve',
                    },
                ],
            },
            {
                id: 'message_processing.mx_messages',
                title: 'MX Messages',
                type: 'collapsable',
                icon: 'heroicons_outline:clipboard-document-check',
                children: [
                    {
                        id: 'message_processing.mx_messages.creating_mx',
                        title: 'Creating MX',
                        type: 'basic',
                        link: '/message-processing/mx/creating',
                    },
                    {
                        id: 'message_processing.mx_messages.modify_mx',
                        title: 'Modify MX',
                        type: 'basic',
                        link: '/message-processing/mx/modify',
                    },
                    {
                        id: 'message_processing.mx_messages.approve_mx',
                        title: 'Approve MX',
                        type: 'basic',
                        link: '/message-processing/mx/approve',
                    },
                ],
            },
        ],
    },
    {
        id: 'reporting',
        title: 'Reporting',
        type: 'collapsable',
        icon: 'heroicons_outline:chart-bar',
        children: [
            {
                id: 'reporting.financial_institution_transfers',
                title: 'Financial Institution Transfers',
                type: 'basic',
                link: '/reporting/financial-institution-transfers',
            },
            {
                id: 'reporting.foreign_exchange',
                title: 'Foreign Exchange',
                type: 'basic',
                link: '/reporting/foreign-exchange',
            },
            {
                id: 'reporting.fixed_loan_deposit_confirmation',
                title: 'Fixed Loan and Deposit Confirmation',
                type: 'basic',
                link: '/reporting/fixed-loan-deposit-confirmation',
            },
            {
                id: 'reporting.letter_of_credit',
                title: 'Letter of Credit',
                type: 'basic',
                link: '/reporting/letter-of-credit',
            },
        ],
    },
    {
        id: 'directory',
        title: 'Directory',
        type: 'collapsable',
        icon: 'heroicons_outline:folder',
        children: [
            {
                id: 'directory.mt',
                title: 'MT',
                type: 'collapsable',
                children: [
                    {
                        id: 'directory.mt.received_mt',
                        title: 'Received MT',
                        type: 'basic',
                        link: '/directory/mt/received',
                    },
                    {
                        id: 'directory.mt.converted_mt',
                        title: 'Converted MT',
                        type: 'basic',
                        link: '/directory/mt/converted',
                    },
                    {
                        id: 'directory.mt.sent_mt',
                        title: 'Sent MT',
                        type: 'basic',
                        link: '/directory/mt/sent',
                    },
                    {
                        id: 'directory.mt.nak_mt',
                        title: 'NAK MT',
                        type: 'basic',
                        link: '/directory/mt/nak',
                    },
                ],
            },
            {
                id: 'directory.mx',
                title: 'MX',
                type: 'collapsable',
                children: [
                    {
                        id: 'directory.mx.received_mx',
                        title: 'Received MX',
                        type: 'basic',
                        link: '/directory/mx/received',
                    },
                    {
                        id: 'directory.mx.sent_mx',
                        title: 'Sent MX',
                        type: 'basic',
                        link: '/directory/mx/sent',
                    },
                ],
            },
        ],
    },
    {
        id: 'translations',
        title: 'Translations',
        type: 'basic',
        icon: 'heroicons_outline:sparkles',
        link: '/translations',
    },
    {
        id: 'user_management',
        title: 'User Management',
        type: 'collapsable',
        icon: 'heroicons_outline:user-group',
        children: [
            {
                id: 'user_management.manage_users',
                title: 'Manage Users',
                type: 'basic',
                link: '/user-management/manage-users',
            },
            {
                id: 'user_management.approve_users',
                title: 'Approve Users',
                type: 'basic',
                link: '/user-management/approve-users',
            },
            {
                id: 'user_management.approve_permissions',
                title: 'Approve Permissions',
                type: 'basic',
                link: '/user-management/approve-permissions',
            },
        ],
    },
    {
        id: 'audit_logs',
        title: 'Audit Logs',
        type: 'basic',
        icon: 'heroicons_outline:arrow-path-rounded-square',
        link: '/audit_logs',
    },
    {
        id: 'settings',
        title: 'Settings',
        type: 'basic',
        icon: 'heroicons_outline:cog',
        link: '/settings',
    },
    {
        id: 'logout',
        title: 'Logout',
        type: 'basic',
        icon: 'heroicons_outline:lock-closed',
        link: '/logout',
    },
];
export const futuristicNavigation: FuseNavigationItem[] = [
    {
        id: 'message_processing',
        title: 'Message Processing',
        type: 'collapsable',
        icon: 'heroicons_outline:envelope',
        children: [
            {
                id: 'message_processing.mt_messages',
                title: 'MT Messages',
                type: 'collapsable',
                icon: 'heroicons_outline:clipboard-document-check',
                children: [
                    {
                        id: 'message_processing.mt_messages.creating_mt',
                        title: 'Creating MT',
                        type: 'basic',
                        link: '/message-processing/mt/creation',
                    },
                    {
                        id: 'message_processing.mt_messages.modify_mt',
                        title: 'Modify MT',
                        type: 'basic',
                        link: '/message-processing/mt/modify',
                    },
                    {
                        id: 'message_processing.mt_messages.approve_center_mt',
                        title: 'Approve Center MT',
                        type: 'basic',
                        link: '/message-processing/mt/approve',
                    },
                ],
            },
            {
                id: 'message_processing.mx_messages',
                title: 'MX Messages',
                type: 'collapsable',
                icon: 'heroicons_outline:clipboard-document-check',
                children: [
                    {
                        id: 'message_processing.mx_messages.creating_mx',
                        title: 'Creating MX',
                        type: 'basic',
                        link: '/message-processing/mx/creating',
                    },
                    {
                        id: 'message_processing.mx_messages.modify_mx',
                        title: 'Modify MX',
                        type: 'basic',
                        link: '/message-processing/mx/modify',
                    },
                    {
                        id: 'message_processing.mx_messages.approve_mx',
                        title: 'Approve MX',
                        type: 'basic',
                        link: '/message-processing/mx/approve',
                    },
                ],
            },
        ],
    },
    {
        id: 'reporting',
        title: 'Reporting',
        type: 'collapsable',
        icon: 'heroicons_outline:chart-bar',
        children: [
            {
                id: 'reporting.financial_institution_transfers',
                title: 'Financial Institution Transfers',
                type: 'basic',
                link: '/reporting/financial-institution-transfers',
            },
            {
                id: 'reporting.foreign_exchange',
                title: 'Foreign Exchange',
                type: 'basic',
                link: '/reporting/foreign-exchange',
            },
            {
                id: 'reporting.fixed_loan_deposit_confirmation',
                title: 'Fixed Loan and Deposit Confirmation',
                type: 'basic',
                link: '/reporting/fixed-loan-deposit-confirmation',
            },
            {
                id: 'reporting.letter_of_credit',
                title: 'Letter of Credit',
                type: 'basic',
                link: '/reporting/letter-of-credit',
            },
        ],
    },
    {
        id: 'directory',
        title: 'Directory',
        type: 'collapsable',
        icon: 'heroicons_outline:folder',
        children: [
            {
                id: 'directory.mt',
                title: 'MT',
                type: 'collapsable',
                children: [
                    {
                        id: 'directory.mt.received_mt',
                        title: 'Received MT',
                        type: 'basic',
                        link: '/directory/mt/received',
                    },
                    {
                        id: 'directory.mt.converted_mt',
                        title: 'Converted MT',
                        type: 'basic',
                        link: '/directory/mt/converted',
                    },
                    {
                        id: 'directory.mt.sent_mt',
                        title: 'Sent MT',
                        type: 'basic',
                        link: '/directory/mt/sent',
                    },
                    {
                        id: 'directory.mt.nak_mt',
                        title: 'NAK MT',
                        type: 'basic',
                        link: '/directory/mt/nak',
                    },
                ],
            },
            {
                id: 'directory.mx',
                title: 'MX',
                type: 'collapsable',
                children: [
                    {
                        id: 'directory.mx.received_mx',
                        title: 'Received MX',
                        type: 'basic',
                        link: '/directory/mx/received',
                    },
                    {
                        id: 'directory.mx.sent_mx',
                        title: 'Sent MX',
                        type: 'basic',
                        link: '/directory/mx/sent',
                    },
                ],
            },
        ],
    },
    {
        id: 'translations',
        title: 'Translations',
        type: 'basic',
        icon: 'heroicons_outline:sparkles',
        link: '/translations',
    },
    {
        id: 'user_management',
        title: 'User Management',
        type: 'collapsable',
        icon: 'heroicons_outline:user-group',
        children: [
            {
                id: 'user_management.manage_users',
                title: 'Manage Users',
                type: 'basic',
                link: '/user-management/manage-users',
            },
            {
                id: 'user_management.approve_users',
                title: 'Approve Users',
                type: 'basic',
                link: '/user-management/approve-users',
            },
            {
                id: 'user_management.approve_permissions',
                title: 'Approve Permissions',
                type: 'basic',
                link: '/user-management/approve-permissions',
            },
        ],
    },
    {
        id: 'audit_logs',
        title: 'Audit Logs',
        type: 'basic',
        icon: 'heroicons_outline:arrow-path-rounded-square',
        link: '/audit_logs',
    },
    {
        id: 'settings',
        title: 'Settings',
        type: 'basic',
        icon: 'heroicons_outline:cog',
        link: '/settings',
    },
    {
        id: 'logout',
        title: 'Logout',
        type: 'basic',
        icon: 'heroicons_outline:lock-closed',
        link: '/logout',
    },
];
export const horizontalNavigation: FuseNavigationItem[] = [
    {
        id: 'message_processing',
        title: 'Message Processing',
        type: 'collapsable',
        icon: 'heroicons_outline:envelope',
        children: [
            {
                id: 'message_processing.mt_messages',
                title: 'MT Messages',
                type: 'collapsable',
                icon: 'heroicons_outline:clipboard-document-check',
                children: [
                    {
                        id: 'message_processing.mt_messages.creating_mt',
                        title: 'Creating MT',
                        type: 'basic',
                        link: '/message-processing/mt/creation',
                    },
                    {
                        id: 'message_processing.mt_messages.modify_mt',
                        title: 'Modify MT',
                        type: 'basic',
                        link: '/message-processing/mt/modify',
                    },
                    {
                        id: 'message_processing.mt_messages.approve_center_mt',
                        title: 'Approve Center MT',
                        type: 'basic',
                        link: '/message-processing/mt/approve',
                    },
                ],
            },
            {
                id: 'message_processing.mx_messages',
                title: 'MX Messages',
                type: 'collapsable',
                icon: 'heroicons_outline:clipboard-document-check',
                children: [
                    {
                        id: 'message_processing.mx_messages.creating_mx',
                        title: 'Creating MX',
                        type: 'basic',
                        link: '/message-processing/mx/creating',
                    },
                    {
                        id: 'message_processing.mx_messages.modify_mx',
                        title: 'Modify MX',
                        type: 'basic',
                        link: '/message-processing/mx/modify',
                    },
                    {
                        id: 'message_processing.mx_messages.approve_mx',
                        title: 'Approve MX',
                        type: 'basic',
                        link: '/message-processing/mx/approve',
                    },
                ],
            },
        ],
    },
    {
        id: 'reporting',
        title: 'Reporting',
        type: 'collapsable',
        icon: 'heroicons_outline:chart-bar',
        children: [
            {
                id: 'reporting.financial_institution_transfers',
                title: 'Financial Institution Transfers',
                type: 'basic',
                link: '/reporting/financial-institution-transfers',
            },
            {
                id: 'reporting.foreign_exchange',
                title: 'Foreign Exchange',
                type: 'basic',
                link: '/reporting/foreign-exchange',
            },
            {
                id: 'reporting.fixed_loan_deposit_confirmation',
                title: 'Fixed Loan and Deposit Confirmation',
                type: 'basic',
                link: '/reporting/fixed-loan-deposit-confirmation',
            },
            {
                id: 'reporting.letter_of_credit',
                title: 'Letter of Credit',
                type: 'basic',
                link: '/reporting/letter-of-credit',
            },
        ],
    },
    {
        id: 'directory',
        title: 'Directory',
        type: 'collapsable',
        icon: 'heroicons_outline:folder',
        children: [
            {
                id: 'directory.mt',
                title: 'MT',
                type: 'collapsable',
                children: [
                    {
                        id: 'directory.mt.received_mt',
                        title: 'Received MT',
                        type: 'basic',
                        link: '/directory/mt/received',
                    },
                    {
                        id: 'directory.mt.converted_mt',
                        title: 'Converted MT',
                        type: 'basic',
                        link: '/directory/mt/converted',
                    },
                    {
                        id: 'directory.mt.sent_mt',
                        title: 'Sent MT',
                        type: 'basic',
                        link: '/directory/mt/sent',
                    },
                    {
                        id: 'directory.mt.nak_mt',
                        title: 'NAK MT',
                        type: 'basic',
                        link: '/directory/mt/nak',
                    },
                ],
            },
            {
                id: 'directory.mx',
                title: 'MX',
                type: 'collapsable',
                children: [
                    {
                        id: 'directory.mx.received_mx',
                        title: 'Received MX',
                        type: 'basic',
                        link: '/directory/mx/received',
                    },
                    {
                        id: 'directory.mx.sent_mx',
                        title: 'Sent MX',
                        type: 'basic',
                        link: '/directory/mx/sent',
                    },
                ],
            },
        ],
    },
    {
        id: 'translations',
        title: 'Translations',
        type: 'basic',
        icon: 'heroicons_outline:sparkles',
        link: '/translations',
    },
    {
        id: 'user_management',
        title: 'User Management',
        type: 'collapsable',
        icon: 'heroicons_outline:user-group',
        children: [
            {
                id: 'user_management.manage_users',
                title: 'Manage Users',
                type: 'basic',
                link: '/user-management/manage-users',
            },
            {
                id: 'user_management.approve_users',
                title: 'Approve Users',
                type: 'basic',
                link: '/user-management/approve-users',
            },
            {
                id: 'user_management.approve_permissions',
                title: 'Approve Permissions',
                type: 'basic',
                link: '/user-management/approve-permissions',
            },
        ],
    },
    {
        id: 'audit_logs',
        title: 'Audit Logs',
        type: 'basic',
        icon: 'heroicons_outline:arrow-path-rounded-square',
        link: '/audit_logs',
    },
    {
        id: 'settings',
        title: 'Settings',
        type: 'basic',
        icon: 'heroicons_outline:cog',
        link: '/settings',
    },
    {
        id: 'logout',
        title: 'Logout',
        type: 'basic',
        icon: 'heroicons_outline:lock-closed',
        link: '/logout',
    },
];
