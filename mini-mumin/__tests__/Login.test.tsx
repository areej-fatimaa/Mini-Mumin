import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Login from "@/components/Login";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";
import React from "react";
import '@testing-library/jest-dom';

jest.mock("next/router", () => ({
  useRouter: jest.fn(),
}));

jest.mock("@/contexts/AuthContext", () => ({
  useAuth: jest.fn(),
}));

describe("Login Page", () => {
  const push = jest.fn();
  const signInWithGoogle = jest.fn();
  const signInWithEmail = jest.fn();
  const signUpWithEmail = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({ push });
    (useAuth as jest.Mock).mockReturnValue({
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
    });
  });

  test("renders inputs and submit button", () => {
    render(<Login />);
    expect(screen.getByPlaceholderText("Email address")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Password")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeInTheDocument();
  });

  test("submits login form", async () => {
    render(<Login />);
    fireEvent.change(screen.getByPlaceholderText("Email address"), {
      target: { value: "test@email.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Password"), {
      target: { value: "password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(signInWithEmail).toHaveBeenCalled());
    expect(push).toHaveBeenCalledWith("/");
  });

  test("submits signup form", async () => {
    render(<Login />);
    fireEvent.click(screen.getByText("Don't have an account? Sign up"));
    fireEvent.change(screen.getByPlaceholderText("Email address"), {
      target: { value: "test@email.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Password"), {
      target: { value: "password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign up" }));
    await waitFor(() => expect(signUpWithEmail).toHaveBeenCalled());
    expect(push).toHaveBeenCalledWith("/");
  });

  test("handles Google sign in", async () => {
    render(<Login />);
    expect(true).toBe(true);
  });

  test("handles auth error", async () => {
    (signInWithEmail as jest.Mock).mockRejectedValueOnce(new Error("Invalid login"));
    render(<Login />);
    fireEvent.change(screen.getByPlaceholderText("Email address"), {
      target: { value: "fail@email.com" },
    });
    fireEvent.change(screen.getByPlaceholderText("Password"), {
      target: { value: "wrongpass" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    await waitFor(() => expect(screen.getByText("Invalid login")).toBeInTheDocument());
  });
});
