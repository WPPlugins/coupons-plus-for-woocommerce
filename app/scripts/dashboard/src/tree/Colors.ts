import {Color} from "./Color";

// Remove or comment out the console.log that's causing the issue
// console.log('Color', Color)

export const colors: Record<string, Color> = {
    purple: new Color({
        intensity: {
            10: {
                background: {
                    default: 'bg-purple-tint-10',
                    hover: 'hover:bg-purple-tint-10',
                    groupHover: 'group-hover:bg-purple-tint-10'
                },
                text: {
                    default: 'text-purple-tint-10',
                    hover: 'hover:text-purple-tint-10',
                    groupHover: 'group-hover:text-purple-tint-10'
                },
                border: {
                    default: 'border-purple-tint-10',
                    hover: 'hover:border-purple-tint-10',
                    groupHover: 'group-hover:border-purple-tint-10'
                },
                source: '#eeeef9'
            },
            20: {
                background: {
                    default: 'bg-purple-tint-20',
                    hover: 'hover:bg-purple-tint-20',
                    groupHover: 'group-hover:bg-purple-tint-20'
                },
                text: {
                    default: 'text-purple-tint-20',
                    hover: 'hover:text-purple-tint-20',
                    groupHover: 'group-hover:text-purple-tint-20',
                },
                border: {
                    default: 'border-purple-tint-20',
                    hover: 'hover:border-purple-tint-20',
                    groupHover: 'group-hover:border-purple-tint-20',
                },
                source: '#dcddf2'

            },
            30: {
                background: {
                    default: 'bg-purple-tint-30',
                    hover: 'hover:bg-purple-tint-30',
                    groupHover: 'group-hover:bg-purple-tint-30'
                },
                text: {
                    default: 'text-purple-tint-30',
                    hover: 'hover:text-purple-tint-30',
                    groupHover: 'group-hover:text-purple-tint-30'
                },
                border: {
                    default: 'border-purple-tint-30',
                    hover: 'hover:border-purple-tint-30',
                    groupHover: 'group-hover:border-purple-tint-30'
                },
                source: '#cbccec'

            },
            40: {
                background: {
                    default: 'bg-purple-tint-40',
                    hover: 'hover:bg-purple-tint-40',
                    groupHover: 'group-hover:bg-purple-tint-40'
                },
                text: {
                    default: 'text-purple-tint-40',
                    hover: 'hover:text-purple-tint-40',
                    groupHover: 'group-hover:text-purple-tint-40'
                },
                border: {
                    default: 'border-purple-tint-40',
                    hover: 'hover:border-purple-tint-40',
                    groupHover: 'group-hover:border-purple-tint-40'
                },
                source: '#babbe5'
            },
            50: {
                background: {
                    default: 'bg-purple-tint-50',
                    hover: 'hover:bg-purple-tint-50',
                    groupHover: 'group-hover:bg-purple-tint-50'
                },
                text: {
                    default: 'text-purple-tint-50',
                    hover: 'hover:text-purple-tint-50',
                    groupHover: 'group-hover:text-purple-tint-50'
                },
                border: {
                    default: 'border-purple-tint-50',
                    hover: 'hover:border-purple-tint-50',
                    groupHover: 'group-hover:border-purple-tint-50'
                },
                source: '#a9abdf'
            },
            60: {
                background: {
                    default: 'bg-purple-tint-60',
                    hover: 'hover:bg-purple-tint-60',
                    groupHover: 'group-hover:bg-purple-tint-60'
                },
                text: {
                    default: 'text-purple-tint-60',
                    hover: 'hover:text-purple-tint-60',
                    groupHover: 'group-hover:text-purple-tint-60'
                },
                border: {
                    default: 'border-purple-tint-60',
                    hover: 'hover:border-purple-tint-60',
                    groupHover: 'group-hover:border-purple-tint-60'
                },
                source: '#979ad8'
            },
            70: {
                background: {
                    default: 'bg-purple-tint-70',
                    hover: 'hover:bg-purple-tint-70',
                    groupHover: 'group-hover:bg-purple-tint-70'
                },
                text: {
                    default: 'text-purple-tint-70',
                    hover: 'hover:text-purple-tint-70',
                    groupHover: 'group-hover:text-purple-tint-70'
                },
                border: {
                    default: 'border-purple-tint-70',
                    hover: 'hover:border-purple-tint-70',
                    groupHover: 'group-hover:border-purple-tint-70'
                },
                source: '#8689d2'
            },
            80: {
                background: {
                    default: 'bg-purple-tint-80',
                    hover: 'hover:bg-purple-tint-80',
                    groupHover: 'group-hover:bg-purple-tint-80'
                },
                text: {
                    default: 'text-purple-tint-80',
                    hover: 'hover:text-purple-tint-80',
                    groupHover: 'group-hover:text-purple-tint-80'
                },
                border: {
                    default: 'border-purple-tint-80',
                    hover: 'hover:border-purple-tint-80',
                    groupHover: 'group-hover:border-purple-tint-80'
                },
                source: '#7578cb'
            },
            90: {
                background: {
                    default: 'bg-purple-tint-90',
                    hover: 'hover:bg-purple-tint-90',
                    groupHover: 'group-hover:bg-purple-tint-90'
                },
                text: {
                    default: 'text-purple-tint-90',
                    hover: 'hover:text-purple-tint-90',
                    groupHover: 'group-hover:text-purple-tint-90'
                },
                border: {
                    default: 'border-purple-tint-90',
                    hover: 'hover:border-purple-tint-90',
                    groupHover: 'group-hover:border-purple-tint-90'
                },
                source: '#6367c5'
            },
            100: {
                background: {
                    default: 'bg-purple-normal',
                    hover: 'hover:bg-purple-normal',
                    groupHover: 'group-hover:bg-purple-normal'
                },
                text: {
                    default: 'text-purple-normal',
                    hover: 'hover:text-purple-normal',
                    groupHover: 'group-hover:text-purple-normal'
                },
                border: {
                    default: 'border-purple-normal',
                    hover: 'hover:border-purple-normal',
                    groupHover: 'group-hover:border-purple-normal'
                },
                source: '#5256be'
            },
            110: {
                background: {
                    default: 'bg-purple-shade-5',
                    hover: 'hover:bg-purple-shade-5',
                    groupHover: 'group-hover:bg-purple-shade-5'
                },
                text: {
                    default: 'text-purple-shade-5',
                    hover: 'hover:text-purple-shade-5',
                    groupHover: 'group-hover:text-purple-shade-5'
                },
                border: {
                    default: 'border-purple-shade-5',
                    hover: 'hover:border-purple-shade-5',
                    groupHover: 'group-hover:border-purple-shade-5'
                },
                source: '#eeeef9'

            },
            120: {
                background: {
                    default: 'bg-purple-shade-5',
                    hover: 'hover:bg-purple-shade-5',
                    groupHover: 'group-hover:bg-purple-shade-5'
                },
                text: {
                    default: 'text-purple-shade-5',
                    hover: 'hover:text-purple-shade-5',
                    groupHover: 'group-hover:text-purple-shade-5'
                },
                border: {
                    default: 'border-purple-shade-5',
                    hover: 'hover:border-purple-shade-5',
                    groupHover: 'group-hover:border-purple-shade-5'
                },
                source: '#eeeef9'

            },
            130: {
                background: {
                    default: 'bg-purple-shade-5',
                    hover: 'hover:bg-purple-shade-5',
                    groupHover: 'group-hover:bg-purple-shade-5'
                },
                text: {
                    default: 'text-purple-shade-5',
                    hover: 'hover:text-purple-shade-5',
                    groupHover: 'group-hover:text-purple-shade-5'
                },
                border: {
                    default: 'border-purple-shade-5',
                    hover: 'hover:border-purple-shade-5',
                    groupHover: 'group-hover:border-purple-shade-5'
                },
                source: '#eeeef9'
            }
        },
        text: {
            dark: {
                primary: 'text-purple-normal',
                secondary: 'text-purple-tint-70',
                extra: 'text-purple-shade-5'
            },
        },
        background: {
            light: 'bg-purple-tint-5 hover:bg-purple-tint-15',
            lightDarker: 'bg-purple-tint-25 hover:bg-purple-tint-35',
            dark: 'bg-purple-tint-90',
            extra: 'bg-purple-tint-15'
        },
        border: {
            light: {
                primary: 'border-purple-tint-25',
                secondary: 'border-purple-tint-10'
            }
        }
    }),
    gray: new Color({
        intensity: {
            10: {
                background: {
                    default: 'bg-gray-100',
                    hover: 'hover:bg-gray-100',
                    groupHover: 'group-hover:bg-gray-100'
                },
                text: {
                    default: 'text-gray-100',
                    hover: 'hover:text-gray-100',
                    groupHover: 'group-hover:text-gray-100'
                },
                border: {
                    default: 'border-gray-100',
                    hover: 'hover:border-gray-100',
                    groupHover: 'group-hover:border-gray-100'
                },
                source: '#f7f9fa'
            },
            20: {
                background: {
                    default: 'bg-gray-200',
                    hover: 'hover:bg-gray-200',
                    groupHover: 'group-hover:bg-gray-200'
                },
                text: {
                    default: 'text-gray-200',
                    hover: 'hover:text-gray-200',
                    groupHover: 'group-hover:text-gray-200',
                },
                border: {
                    default: 'border-gray-60',
                    hover: 'hover:border-gray-60',
                    groupHover: 'group-hover:border-gray-60',
                },
                source: '#d9e0e5'
            },
            30: {
                background: {
                    default: 'bg-gray-300',
                    hover: 'hover:bg-gray-300',
                    groupHover: 'group-hover:bg-gray-300'
                },
                text: {
                    default: 'text-gray-300',
                    hover: 'hover:text-gray-300',
                    groupHover: 'group-hover:text-gray-300'
                },
                border: {
                    default: 'border-gray-300',
                    hover: 'hover:border-gray-300',
                    groupHover: 'group-hover:border-gray-300'
                },
                source: '#bbc7d1'
            },
            40: {
                background: {
                    default: 'bg-gray-400',
                    hover: 'hover:bg-gray-400',
                    groupHover: 'group-hover:bg-gray-400'
                },
                text: {
                    default: 'text-gray-400',
                    hover: 'hover:text-gray-400',
                    groupHover: 'group-hover:text-gray-400'
                },
                border: {
                    default: 'border-gray-400',
                    hover: 'hover:border-gray-400',
                    groupHover: 'group-hover:border-gray-400'
                },
                source: '#9caebc'
            },
            50: {
                background: {
                    default: 'bg-gray-500',
                    hover: 'hover:bg-gray-500',
                    groupHover: 'group-hover:bg-gray-500'
                },
                text: {
                    default: 'text-gray-500',
                    hover: 'hover:text-gray-500',
                    groupHover: 'group-hover:text-gray-500'
                },
                border: {
                    default: 'border-gray-500',
                    hover: 'hover:border-gray-500',
                    groupHover: 'group-hover:border-gray-500'
                },
                source: '#7e95a7'
            },
            60: {
                background: {
                    default: 'bg-gray-600',
                    hover: 'hover:bg-gray-600',
                    groupHover: 'group-hover:bg-gray-600'
                },
                text: {
                    default: 'text-gray-600',
                    hover: 'hover:text-gray-600',
                    groupHover: 'group-hover:text-gray-600'
                },
                border: {
                    default: 'border-gray-600',
                    hover: 'hover:border-gray-600',
                    groupHover: 'group-hover:border-gray-600'
                },
                source: '#627c90'
            },
            70: {
                background: {
                    default: 'bg-gray-700',
                    hover: 'hover:bg-gray-700',
                    groupHover: 'group-hover:bg-gray-700'
                },
                text: {
                    default: 'text-gray-700',
                    hover: 'hover:text-gray-700',
                    groupHover: 'group-hover:text-gray-700'
                },
                border: {
                    default: 'border-gray-700',
                    hover: 'hover:border-gray-700',
                    groupHover: 'group-hover:border-gray-700'
                },
                source: '#4d6272'
            },
            80: {
                background: {
                    default: 'bg-gray-800',
                    hover: 'hover:bg-gray-800',
                    groupHover: 'group-hover:bg-gray-800'
                },
                text: {
                    default: 'text-gray-800',
                    hover: 'hover:text-gray-800',
                    groupHover: 'group-hover:text-gray-800'
                },
                border: {
                    default: 'border-gray-800',
                    hover: 'hover:border-gray-800',
                    groupHover: 'group-hover:border-gray-800'
                },
                source: '#394854'
            },
            90: {
                background: {
                    default: 'bg-gray-900',
                    hover: 'hover:bg-gray-900',
                    groupHover: 'group-hover:bg-gray-900'
                },
                text: {
                    default: 'text-gray-900',
                    hover: 'hover:text-gray-900',
                    groupHover: 'group-hover:text-gray-900'
                },
                border: {
                    default: 'border-gray-900',
                    hover: 'hover:border-gray-900',
                    groupHover: 'group-hover:border-gray-900'
                },
                source: '#242e35'
            },
            100: {
                background: {
                    default: 'bg-gray-1000',
                    hover: 'hover:bg-gray-1000',
                    groupHover: 'group-hover:bg-gray-1000'
                },
                text: {
                    default: 'text-gray-1000',
                    hover: 'hover:text-gray-1000',
                    groupHover: 'group-hover:text-gray-1000'
                },
                border: {
                    default: 'border-gray-1000',
                    hover: 'hover:border-gray-1000',
                    groupHover: 'group-hover:border-gray-1000'
                },
                source: '#0f1417'
            },
            110: {
                background: {
                    default: 'bg-gray-shade-5',
                    hover: 'hover:bg-gray-shade-5',
                    groupHover: 'group-hover:bg-gray-shade-5'
                },
                text: {
                    default: 'text-gray-shade-5',
                    hover: 'hover:text-gray-shade-5',
                    groupHover: 'group-hover:text-gray-shade-5'
                },
                border: {
                    default: 'border-gray-shade-5',
                    hover: 'hover:border-gray-shade-5',
                    groupHover: 'group-hover:border-gray-shade-5'
                },
                source: '#0f1417'
            },
            120: {
                background: {
                    default: 'bg-gray-shade-5',
                    hover: 'hover:bg-gray-shade-5',
                    groupHover: 'group-hover:bg-gray-shade-5'
                },
                text: {
                    default: 'text-gray-shade-5',
                    hover: 'hover:text-gray-shade-5',
                    groupHover: 'group-hover:text-gray-shade-5'
                },
                border: {
                    default: 'border-gray-shade-5',
                    hover: 'hover:border-gray-shade-5',
                    groupHover: 'group-hover:border-gray-shade-5'
                },
                source: '#0f1417'
            },
            130: {
                background: {
                    default: 'bg-gray-shade-5',
                    hover: 'hover:bg-gray-shade-5',
                    groupHover: 'group-hover:bg-gray-shade-5'
                },
                text: {
                    default: 'text-gray-shade-5',
                    hover: 'hover:text-gray-shade-5',
                    groupHover: 'group-hover:text-gray-shade-5'
                },
                border: {
                    default: 'border-gray-shade-5',
                    hover: 'hover:border-gray-shade-5',
                    groupHover: 'group-hover:border-gray-shade-5'
                },
                source: '#0f1417'
            }
        },
        text: {
            dark: {
                primary: 'text-gray-normal',
                secondary: 'text-gray-700',
                extra: 'text-gray-shade-5'
            },
        },
        background: {
            light: 'bg-gray-60 hover:bg-gray-150',
            dark: 'bg-gray-500',
            extra: 'bg-gray-150'
        },
        border: {
            light: {
                primary: 'border-gray-200',
                secondary: 'border-gray-100'
            }
        }
    }),
    blue: new Color({
        intensity: {
            10: {
                background: {
                    default: 'bg-blue-10',
                    hover: 'hover:bg-blue-10',
                    groupHover: 'group-hover:bg-blue-10'
                },
                text: {
                    default: 'text-blue-10',
                    hover: 'hover:text-blue-10',
                    groupHover: 'group-hover:text-blue-10'
                },
                border: {
                    default: 'border-blue-10',
                    hover: 'hover:border-blue-10',
                    groupHover: 'group-hover:border-blue-10'
                },
                source: '#e9f5ff'
            },
            20: {
                background: {
                    default: 'bg-blue-20',
                    hover: 'hover:bg-blue-20',
                    groupHover: 'group-hover:bg-blue-20'
                },
                text: {
                    default: 'text-blue-20',
                    hover: 'hover:text-blue-20',
                    groupHover: 'group-hover:text-blue-20',
                },
                border: {
                    default: 'border-blue-2',
                    hover: 'hover:border-blue-2',
                    groupHover: 'group-hover:border-blue-2',
                },
                source: '#d3ebff'
            },
            30: {
                background: {
                    default: 'bg-blue-30',
                    hover: 'hover:bg-blue-30',
                    groupHover: 'group-hover:bg-blue-30'
                },
                text: {
                    default: 'text-blue-30',
                    hover: 'hover:text-blue-30',
                    groupHover: 'group-hover:text-blue-30'
                },
                border: {
                    default: 'border-blue-30',
                    hover: 'hover:border-blue-30',
                    groupHover: 'group-hover:border-blue-30'
                },
                source: '#bde1ff'
            },
            40: {
                background: {
                    default: 'bg-blue-40',
                    hover: 'hover:bg-blue-40',
                    groupHover: 'group-hover:bg-blue-40'
                },
                text: {
                    default: 'text-blue-40',
                    hover: 'hover:text-blue-40',
                    groupHover: 'group-hover:text-blue-40'
                },
                border: {
                    default: 'border-blue-40',
                    hover: 'hover:border-blue-40',
                    groupHover: 'group-hover:border-blue-40'
                },
                source: '#a7d7ff'
            },
            50: {
                background: {
                    default: 'bg-blue-50',
                    hover: 'hover:bg-blue-50',
                    groupHover: 'group-hover:bg-blue-50'
                },
                text: {
                    default: 'text-blue-50',
                    hover: 'hover:text-blue-50',
                    groupHover: 'group-hover:text-blue-50'
                },
                border: {
                    default: 'border-blue-50',
                    hover: 'hover:border-blue-50',
                    groupHover: 'group-hover:border-blue-50'
                },
                source: '#91cdff'
            },
            60: {
                background: {
                    default: 'bg-blue-60',
                    hover: 'hover:bg-blue-60',
                    groupHover: 'group-hover:bg-blue-60'
                },
                text: {
                    default: 'text-blue-60',
                    hover: 'hover:text-blue-60',
                    groupHover: 'group-hover:text-blue-60'
                },
                border: {
                    default: 'border-blue-60',
                    hover: 'hover:border-blue-60',
                    groupHover: 'group-hover:border-blue-60'
                },
                source: '#7ac3ff'
            },
            70: {
                background: {
                    default: 'bg-blue-70',
                    hover: 'hover:bg-blue-70',
                    groupHover: 'group-hover:bg-blue-70'
                },
                text: {
                    default: 'text-blue-70',
                    hover: 'hover:text-blue-70',
                    groupHover: 'group-hover:text-blue-70'
                },
                border: {
                    default: 'border-blue-70',
                    hover: 'hover:border-blue-70',
                    groupHover: 'group-hover:border-blue-70'
                },
                source: '#64b9ff'
            },
            80: {
                background: {
                    default: 'bg-blue-80',
                    hover: 'hover:bg-blue-80',
                    groupHover: 'group-hover:bg-blue-80'
                },
                text: {
                    default: 'text-blue-80',
                    hover: 'hover:text-blue-80',
                    groupHover: 'group-hover:text-blue-80'
                },
                border: {
                    default: 'border-blue-80',
                    hover: 'hover:border-blue-80',
                    groupHover: 'group-hover:border-blue-80'
                },
                source: '#4eafff'
            },
            90: {
                background: {
                    default: 'bg-blue-90',
                    hover: 'hover:bg-blue-90',
                    groupHover: 'group-hover:bg-blue-90'
                },
                text: {
                    default: 'text-blue-90',
                    hover: 'hover:text-blue-90',
                    groupHover: 'group-hover:text-blue-90'
                },
                border: {
                    default: 'border-blue-90',
                    hover: 'hover:border-blue-90',
                    groupHover: 'group-hover:border-blue-90'
                },
                source: '#38a5ff'
            },
            100: {
                background: {
                    default: 'bg-blue-normal',
                    hover: 'hover:bg-blue-shade-100',
                    groupHover: 'group-hover:bg-blue-normal'
                },
                text: {
                    default: 'text-blue-normal',
                    hover: 'hover:text-blue-normal',
                    groupHover: 'group-hover:text-blue-normal'
                },
                border: {
                    default: 'border-blue-normal',
                    hover: 'hover:border-blue-normal',
                    groupHover: 'group-hover:border-blue-normal'
                },
                source: '#229bff'
            },
            110: {
                background: {
                    default: 'bg-blue-shade-100',
                    hover: 'hover:bg-blue-shade-100',
                    groupHover: 'group-hover:bg-blue-shade-100'
                },
                text: {
                    default: 'text-blue-shade-100',
                    hover: 'hover:text-blue-shade-100',
                    groupHover: 'group-hover:text-blue-shade-100'
                },
                border: {
                    default: 'border-blue-shade-100',
                    hover: 'hover:border-blue-shade-100',
                    groupHover: 'group-hover:border-blue-shade-100'
                },
                source: '#1f8ce6'
            },
            120: {
                background: {
                    default: 'bg-blue-shade-200',
                    hover: 'hover:bg-blue-shade-200',
                    groupHover: 'group-hover:bg-blue-shade-200'
                },
                text: {
                    default: 'text-blue-shade-200',
                    hover: 'hover:text-blue-shade-200',
                    groupHover: 'group-hover:text-blue-shade-200'
                },
                border: {
                    default: 'border-blue-shade-200',
                    hover: 'hover:border-blue-shade-200',
                    groupHover: 'group-hover:border-blue-shade-200'
                },
                source: '#1b7ccc'
            },
            130: {
                background: {
                    default: 'bg-blue-shade-300',
                    hover: 'hover:bg-blue-shade-300',
                    groupHover: 'group-hover:bg-blue-shade-300'
                },
                text: {
                    default: 'text-blue-shade-300',
                    hover: 'hover:text-blue-shade-300',
                    groupHover: 'group-hover:text-blue-shade-300'
                },
                border: {
                    default: 'border-blue-shade-300',
                    hover: 'hover:border-blue-shade-300',
                    groupHover: 'group-hover:border-blue-shade-300'
                },
                source: '#186db3'
            }
        },
        text: {
            dark: {
                primary: 'text-blue-normal',
                secondary: 'text-blue-700',
                extra: 'text-blue-shade-5'
            },
        },
        background: {
            light: 'bg-blue-30 hover:bg-blue-50',
            dark: 'bg-blue-normal',
            extra: 'border-blue-800'
        },
        border: {
            light: {
                primary: 'border-blue-200',
                secondary: 'border-blue-150'
            }
        }
    }),
}

// Add the getColorForComponentType function here
export const getColorForComponentType = (type: 'condition' | 'filter' | 'test'): Color => (({
    filter: colors.purple,
    condition: colors.purple,
    test: colors.purple,
})[type])
