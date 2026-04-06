
import ModalTaskFormFields, { TaskFormFieldsProps } from "./ModalTaskFormFields";
import DrawerTaskFormFields from "./DrawerTaskFormFields";

interface ExtendedTaskFormFieldsProps extends TaskFormFieldsProps {
    variant: "modal" | "drawer";
    isProjectDisabled?: boolean;
}

const TaskFormFields = ({variant, isProjectDisabled, ...rest}: ExtendedTaskFormFieldsProps) => {

    if (variant === "modal") {
        return <ModalTaskFormFields {...rest} isProjectDisabled={isProjectDisabled} />;
    }

    return <DrawerTaskFormFields {...rest} isProjectDisabled={isProjectDisabled} />;
};

export default TaskFormFields;
