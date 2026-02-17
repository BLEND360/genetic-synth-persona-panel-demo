import type { ReactNode } from "react";
import { Header } from "./Header";

interface MainLayoutProps {
	children: ReactNode;
}

export function MainLayout({ children }: MainLayoutProps) {
	return (
		<div className="flex h-full w-full flex-col">
			<Header />
			<div className="min-h-0 flex-1">{children}</div>
		</div>
	);
}
