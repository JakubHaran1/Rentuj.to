import axios from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { AuthService } from "../../services/authService";
import type { LoginCredentialsType } from "../../types/userTypes";
import Button from "../common/forms/Button";
import ErrorMessage from "../common/forms/ErrorMessage";
import Input from "../common/forms/Input";
import { useUserContext } from "../context/UserContext";

type SignInFormProps = {
  isOpen: boolean;
  onToggle: () => void;
  onSuccess: () => void;
  loginPrompt: "listing" | "property" | null;
};

type RemindPasswordType = {
  email: string;
};

function SignInForm({
  isOpen,
  onToggle,
  onSuccess,
  loginPrompt,
}: SignInFormProps) {
  const { setUser } = useUserContext();
  const [formType, setFormType] = useState(true);
  const [remindState, setRemindState] = useState<string>("");

  const loginForm = useForm<LoginCredentialsType>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const remindForm = useForm<RemindPasswordType>({
    defaultValues: {
      email: "",
    },
  });
  const onSubmitLogin = async (values: LoginCredentialsType) => {
    try {
      const response = await AuthService.login(values);
      setUser(response.user);
      onSuccess();
      loginForm.reset();
    } catch (error: unknown) {
      loginForm.setError("root.server", {
        type: "server",
        message: axios.isAxiosError<{ detail?: string }>(error)
          ? (error.response?.data?.detail ?? "Unable to sign in.")
          : "An unexpected error occurred.",
      });
    }
  };

  const onSubmitRemind = async (value: RemindPasswordType) => {
    try {
      const resp = await AuthService.remindPassword(value.email);
      setRemindState(resp.detail);
      remindForm.reset();
    } catch {
      remindForm.setError("root.server", {
        type: "server",
        message: "Unable to send an activation message.",
      });
    }
  };

  const onResetRemind = () => {
    remindForm.reset();
    setFormType(true);
    setRemindState("");
  };
  return (
    <details className="account-menu relative" open={isOpen}>
      <summary
        className="inline-flex cursor-pointer list-none items-center justify-center rounded-lg border border-[#2f80ed] bg-transparent px-4 py-2.5 text-sm font-semibold text-[#2f80ed] transition-colors hover:bg-[#2f80ed] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f80ed] dark:hover:bg-[#2f80ed] dark:hover:text-white"
        onClick={(event) => {
          event.preventDefault();
          onToggle();
          onResetRemind();
        }}
      >
        Sign in
      </summary>
      {formType ? (
        <form
          className="account-menu__panel absolute right-0 z-20 mt-2 w-[min(20rem,90vw)] rounded-xl border border-[#c2c9d2] bg-[#e9edf2] p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
          noValidate
          onSubmit={loginForm.handleSubmit(onSubmitLogin)}
        >
          <div className="text-right">
            <button
              className="cursor-pointer "
              onClick={(event) => {
                event.preventDefault();
                onToggle();
              }}
            >
              <i className="fa-solid fa-x text-sm text-[#16324f] text-xs dark:text-white"></i>
            </button>
          </div>

          {loginForm.formState.errors.root?.server && (
            <ErrorMessage
              txt={loginForm.formState.errors.root.server.message}
            />
          )}

          <h2 className="text-lg font-semibold text-[#16324f] dark:text-white">
            Welcome back
          </h2>
          <p className="mt-1 text-sm text-[#6b7280] dark:text-slate-400">
            Sign in to manage your rentals.
          </p>
          {loginPrompt && (
            <p className="mt-4 text-sm font-medium text-[#16324f] dark:text-slate-200">
              To add {loginPrompt === "listing" ? "a listing" : "a property"},
              you need to be logged in.
            </p>
          )}
          <Input
            className="mt-1.5 px-3 py-2.5"
            labelClassName="mt-4"
            autoComplete="email"
            error={loginForm.formState.errors.email?.message}
            label="Email"
            placeholder="you@example.com"
            type="email"
            {...loginForm.register("email", {
              required: "Email is required to login",
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: "Enter a valid email address.",
              },
            })}
          />
          <Input
            className="mt-1.5 px-3 py-2.5"
            labelClassName="mt-4"
            autoComplete="current-password"
            error={loginForm.formState.errors.password?.message}
            label="Password"
            aria-invalid={Boolean(loginForm.formState.errors.password)}
            placeholder="Create a password"
            type="password"
            {...loginForm.register("password", {
              required: "Password is required",
            })}
          />
          <Button
            className="mt-5 w-full rounded-lg px-4 py-3"
            disabled={loginForm.formState.isSubmitting}
            type="submit"
          >
            {loginForm.formState.isSubmitting ? "Signing in..." : "Sign in"}
          </Button>

          <p
            className=" text-[#16324f] dark:text-slate-200 mt-4 text-center text-sm cursor-pointer"
            onClick={() => setFormType(false)}
          >
            Password recovery
          </p>
        </form>
      ) : (
        <form
          className="account-menu__panel absolute right-0 z-20 mt-2 w-[min(20rem,90vw)] rounded-xl border border-[#c2c9d2] bg-[#e9edf2] p-5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
          noValidate
          onSubmit={remindForm.handleSubmit(onSubmitRemind)}
        >
          <button
            className="cursor-pointer text-right"
            onClick={(event) => {
              event.preventDefault();
              onToggle();
              onResetRemind();
            }}
          >
            <i className="fa-solid fa-x text-sm text-[#16324f] text-xs dark:text-white"></i>
          </button>
          {remindForm.formState.errors.root?.server && (
            <ErrorMessage
              txt={remindForm.formState.errors.root.server.message}
            />
          )}

          <h2 className="text-lg font-semibold text-[#16324f] dark:text-white">
            Welcome back
          </h2>

          {remindState ? (
            <p className="mt-1 text-sm text-green-600 dark:text-green-400">
              {remindState}
            </p>
          ) : (
            <p className="mt-1 text-sm text-[#6b7280] dark:text-slate-400">
              If you forget the password, you can easly remind it:
            </p>
          )}
          {remindForm.formState.errors.root?.server && (
            <ErrorMessage
              txt={remindForm.formState.errors.root.server.message}
            />
          )}
          <Input
            className="mt-1.5 px-3 py-2.5"
            autoComplete="email"
            error={remindForm.formState.errors.email?.message}
            label="Email"
            placeholder="you@example.com"
            type="email"
            {...remindForm.register("email", {
              required: "Email is required to remind a password",
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: "Enter a valid email address.",
              },
            })}
          />
          <Button
            className="mt-5 w-full rounded-lg px-4 py-3"
            disabled={remindForm.formState.isSubmitting}
            type="submit"
          >
            {remindForm.formState.isSubmitting
              ? "Sending"
              : "Send  a reminder message"}
          </Button>
          <p
            className=" text-[#16324f] dark:text-slate-200 mt-4 text-center text-sm cursor-pointer"
            onClick={() => {
              setFormType(true);
              onResetRemind();
            }}
          >
            Back to log in
          </p>
        </form>
      )}
    </details>
  );
}

export default SignInForm;
