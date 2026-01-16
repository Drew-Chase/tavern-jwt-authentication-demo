import {Button, Form, Input, Link, Tooltip} from "@heroui/react";
import {useEffect, useRef, useState} from "react";
import {Icon} from "@iconify-icon/react";
import {useAuth} from "../providers/AuthenticationProvider.tsx";
import {useNavigate} from "react-router-dom";

export default function LoginPage()
{
    const {login} = useAuth();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const formRef = useRef<HTMLFormElement | null>(null);

    useEffect(() =>
    {
        let form = formRef.current;
        if (!form) return;
        const submitHandler = async (event: SubmitEvent) =>
        {
            event.preventDefault();
            let formData = new FormData(event.target as HTMLFormElement);
            console.log("Submitted form: ", formData);
            try
            {
                await login(formData.get("username") as string, formData.get("password") as string);
                navigate("/");
            } catch (error)
            {
                console.error("Failed to authenticate: ", error);
            }
        };
        form.addEventListener("submit", submitHandler);

        return () =>
        {
            form.removeEventListener("submit", submitHandler);
        };
    }, [formRef]);

    return (
        <div className={"h-dvh flex items-center justify-center"}>
            <div className={"w-1/3 min-w-[300px] max-w-[800px] gap-8 flex flex-col items-center bg-gray-300 rounded-lg shadow-md px-16 py-8 outline outline-primary drop-shadow-2xl"}>
                <div className={"w-full flex flex-col gap-2"}>
                    <h1 className={"font-bold text-4xl w-full text-start"}>Login</h1>
                    <h4 className={"text-xl"}>TAVERN JWT Authentication Demo</h4>
                </div>
                <Form className={"w-full gap-4"} ref={formRef}>
                    <Input
                        label={"Username"}
                        name={"username"}
                        autoComplete={"webauthn username"}
                        required
                        fullWidth
                    />
                    <Input
                        label={"password"}
                        name={"password"}
                        type={showPassword ? "text" : "password"}
                        autoComplete={"webauthn password"}
                        required
                        fullWidth
                        endContent={
                            <Tooltip content={showPassword ? "Hide Password" : "Show Password"}>
                                <Button isIconOnly onPress={() => setShowPassword(prev => !prev)}>
                                    <Icon icon={showPassword ? "heroicons:eye-slash-16-solid" : "mdi:eye"}/>
                                </Button>
                            </Tooltip>
                        }
                    />
                    <Button color={"primary"} type={"submit"} fullWidth>Login</Button>
                </Form>
                <p>If you don't already have an account <Link href={"/register"}>Register Here</Link></p>
            </div>
        </div>
    );
}