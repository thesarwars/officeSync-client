
import React from "react";
import ModalTaskFormFields, { TaskFormFieldsProps } from "./ModalTaskFormFields";
import DrawerTaskFormFields from "./DrawerTaskFormFields";

interface ExtendedTaskFormFieldsProps extends TaskFormFieldsProps {
    variant: "modal" | "drawer";
}

const TaskFormFields = ({variant, ...rest}: ExtendedTaskFormFieldsProps) => {

    if (variant === "modal") {
        return <ModalTaskFormFields {...rest} />;
    }

    return <DrawerTaskFormFields {...rest} />;
};

export default TaskFormFields;
