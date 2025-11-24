import React, {FC} from "react";
import {Container} from "./Container";
import {__} from "../../globals";
import {Button} from "./Button";
import {times} from "lodash";
import {TimeSlot, TimeSlotField} from "./TimeSlotField";

export type WeeklyScheduleFieldsProps = {
    timeSlots: TimeSlot[],
    onNewTimeSlot: () => void,
    onTimeSlotChange: (index, timeSlot: TimeSlot) => void,
    onRemoveTimeSlot: (index: number) => void
}

export const WeeklyScheduleFields: FC<WeeklyScheduleFieldsProps> = ({
                                                                        timeSlots,
                                                                        onNewTimeSlot,
                                                                        onTimeSlotChange,
                                                                        onRemoveTimeSlot
                                                                    }) => {
    return <Container withBorder={false}>
        {timeSlots.map((timeSlot, index) => <Container>
            <div className="grid grid-cols-1 gap-x-2 gap-y-3">
                <TimeSlotField
                    timeSlot={timeSlot}
                    onAddDay={(day) => {
                        onTimeSlotChange(index, {
                            ...timeSlot,
                            days: [...timeSlot.days, day]
                        })
                    }}
                    onRemoveDay={(day) => {
                        onTimeSlotChange(index, {
                            ...timeSlot,
                            days: timeSlot.days.filter(d => d !== day)
                        })
                    }}
                    onTimeTypeChange={(type) => {
                        onTimeSlotChange(index, {
                            ...timeSlot,
                            time: {
                                ...timeSlot.time,
                                type
                            }
                        })
                    }}
                    onTimeValueChange={(timeValue) => {
                        onTimeSlotChange(index, {
                            ...timeSlot,
                            time: {
                                ...timeSlot.time,
                                value: timeValue
                            }
                        })
                    }}
                />
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                 className="min-w-5 min-h-5 max-w-5 max-h-5 text-gray-300" onClick={() => onRemoveTimeSlot(index)}>
                <path fillRule="evenodd"
                      d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72Z"
                      clipRule="evenodd"/>
            </svg>
        </Container>)}
        <Button preset={'blue'} onClick={onNewTimeSlot}>
            {__('Add Time Slot')}
        </Button>
    </Container>
}
