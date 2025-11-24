import React, {FC} from "react";
import {MultiSelect} from "../fields/MultiSelect";
import {pad, range} from "lodash";
import {CouponsPlus} from "../../globals";
import {MultiSelectSearch} from "../fields/MultiSelectSearch";
import {TimeField} from "../fields/TimeField";

export type TimeSlot = {
    days: number[]; // [0 is sunday, 1 is monday, ..., 6 is saturday]
    time: {
        type: 'hours' | 'range';
        value: string[] | [string, string]; // e.g., ['00:00', '10:00'] for range or [0, 10, 18] for hours
    };
}

export type TimeSlotProps = {
    timeSlot: TimeSlot,
    onAddDay: (day: number) => void,
    onRemoveDay: (day: number) => void,
    onTimeTypeChange: (type: 'hours' | 'range') => void,
    onTimeValueChange: (value: [string, string] | string[]) => void
}

function getDayOptions(days: number[] = range(7)): { id: string, label: string; value: string }[] {
    return days.map(day => ({
        id: day.toString(),
        // @ts-ignore
        label: CouponsPlus.time.daysList[day],
        value: day.toString()
    }))
}

function getTimeTypeOptions(): { id: string, label: string; value: string }[] {
    return [
        {id: 'hours', label: 'Hours', value: 'hours'},
        {id: 'range', label: 'Range', value: 'range'}
    ]
}

function timeForRange(value: undefined | any[] | [string, string]): [string, string] {
    if (!Array.isArray(value) || value.length < 2) {
        return ['00:00', '23:59']; // Default to full day if no value is provided
    }

    return value as [string, string]
}

function getHourOptions(): { id: string, label: string; value: string }[] {
    return range(24).map(hour => {
        const paddedHour = hour.toString().padStart(2, '0');
        return {
            id: hour.toString(),
            // show am or pm label
            label: `${paddedHour} ${hour < 12 ? 'AM' : 'PM'}`,
            value: hour.toString()
        }
    });
}

export const TimeSlotField: FC<TimeSlotProps> = ({
                                                     timeSlot: {days, time},
                                                     onAddDay,
                                                     onRemoveDay,
                                                     onTimeTypeChange,
                                                     onTimeValueChange
                                                 }) => {
    return <>
        <MultiSelect value={days.map(String)}
                     onSelectedValue={({id}) => onAddDay(parseInt(id))}
                     options={getDayOptions()}
                     onRemovedValue={({id}) => onRemoveDay(parseInt(id))}

        />
        <div>
            <MultiSelectSearch options={getTimeTypeOptions()}
                               onSelectedValue={({id}) => onTimeTypeChange(id as 'hours' | 'range')}
                               selectedValue={time.type}
                               style={'gray'}
                               size={'small'}
                               width={'auto'}
            />
            {time.type === 'range' && (
                [0, 1].map(index => <TimeField source={timeForRange(time.value)[index]}
                                               onChange={(newTime) => {
                                                   const otherTime = timeForRange(time.value)[index === 0 ? 1 : 0];

                                                   const firstTime = index === 0 ? newTime : otherTime;
                                                   const secondTime = index === 0 ? otherTime : newTime;

                                                   onTimeValueChange([
                                                       // DO NOT CHANGE THE ORDER OF THESE VALUES
                                                       firstTime,
                                                       secondTime
                                                   ])
                                               }}
                                               narrow={true}
                />)
            )}
            {time.type === 'hours' && <MultiSelect
                options={getHourOptions()}
                value={time.value.map(String)}
                onSelectedValue={({id}) => onTimeValueChange([
                    ...time.value,
                    id
                ])}
                onRemovedValue={({id}) => {
                    onTimeValueChange(time.value.filter(hour => hour !== id))
                }}
            />
            }
        </div>
    </>;
}
