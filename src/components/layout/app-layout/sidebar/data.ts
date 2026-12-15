import {
  AiIcon,
} from '@/icons/layout'
import type { NavItem } from './types'
import LinkIcon from '@/icons/layout/LinkIcon.vue'
import ExecutionIcon from '@/icons/layout/ExecutionIcon.vue'
import KeyIcon from '@/icons/layout/KeyIcon.vue'
import ChatIcon from '@/icons/layout/ChatIcon.vue'

export const navItems: NavItem[] = [
  {
    icon: AiIcon,
    name: 'Agents',
    subItems: [
      {
        name: 'Agent List',
        path: '/agents',
      },
      {
        name: 'Create Agent',
        path: '/agents/create',
      },
    ],
  },
  {
    icon: ChatIcon,
    name: 'Conversation',
    subItems: [
      {
        name: 'Conversation List',
        path: '/conversation',
      },
    ],
  },
  {
    icon: ExecutionIcon,
    name: 'Execution',
    subItems: [
      {
        name: 'Execution List',
        path: '/execution',
      },
      {
        name: 'Http Stream',
        path: '/execution/http-stream',
      },
    ],
  },

  {
    icon: LinkIcon,
    name: 'Platform',
    subItems: [
      {
        name: 'Platform List',
        path: '/platform',
      },
    ],
  },

  // {
  //   icon: LayoutGridIcon,
  //   name: 'Dashboard',
  //   subItems: [{ name: 'Ecommerce', path: '/' }],
  // },
  // {
  //   icon: CalendarIcon,
  //   name: 'Calendar',
  //   path: '/calendar',
  // },
  // {
  //   icon: UserCircleIcon,
  //   name: 'User Profile',
  //   path: '/profile',
  // },
  // {
  //   icon: ListIcon,
  //   name: 'Forms',
  //   subItems: [{ name: 'Form Elements', path: '/form-elements' }],
  // },
  // {
  //   icon: TableIcon,
  //   name: 'Tables',
  //   subItems: [{ name: 'Basic Tables', path: '/basic-tables' }],
  // },
  // {
  //   icon: PageIcon,
  //   name: 'Pages',
  //   subItems: [
  //     { name: 'Blank Page', path: '/blank' },
  //     { name: '404 Error', path: '/error-404' },
  //   ],
  // },
]

export const othersItems: NavItem[] = [
  {
    icon: KeyIcon,
    name: 'Api Key',
    subItems: [
      {
        name: 'Api Key List',
        path: '/api-keys',
      },
    ],
  },
  // {
  //   icon: BoxIcon,
  //   name: 'UI Elements',
  //   subItems: [
  //     { name: 'Alerts', path: '/alerts' },
  //     { name: 'Avatar', path: '/avatars' },
  //     { name: 'Badge', path: '/badge' },
  //     { name: 'Buttons', path: '/buttons' },
  //     { name: 'Images', path: '/images' },
  //     { name: 'Videos', path: '/videos' },
  //   ],
  // },
  // {
  //   icon: PluginIcon,
  //   name: 'Authentication',
  //   subItems: [
  //     { name: 'Sign In', path: '/signin' },
  //     { name: 'Sign Up', path: '/signup' },
  //   ],
  // },
]
