import React from "react";
import { Button } from "@astryxdesign/core/Button";
import { Heading } from "@astryxdesign/core/Heading";
import { Text } from "@astryxdesign/core/Text";
import { VStack } from "@astryxdesign/core/VStack";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches render errors anywhere in the tree so an unexpected failure shows a
 * recoverable message instead of a blank screen.
 */
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error("Uncaught error:", error, info);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <VStack gap={3} align="center" justify="center" height="100%" padding={6}>
          <Heading level={1}>Something went wrong</Heading>
          <Text type="supporting">
            An unexpected error occurred. Reloading usually fixes it. Your data is still on this
            device.
          </Text>
          <Button label="Reload" variant="primary" onClick={() => window.location.reload()} />
        </VStack>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
