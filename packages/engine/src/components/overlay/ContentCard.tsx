import { BarChart3, Brain, CircleCheck, Database, Search, Table2, Zap } from "lucide-react";
import { type ComponentType, type ReactNode, useEffect, useRef } from "react";
import { cn } from "../../lib/cn";
import { useEngineTheme } from "../../theme/ThemeContext";

const ICONS: Record<string, ComponentType<{ className?: string }>> = {
	brain: Brain,
	eye: Search,
	database: Database,
	table: Table2,
	chart: BarChart3,
	bolt: Zap,
	check: CircleCheck,
};

interface ContentCardProps {
	variant: string;
	title?: string;
	icon?: string;
	children: ReactNode;
	onMount?: () => void;
}

export function ContentCard({ variant, title, icon, children, onMount }: ContentCardProps) {
	const { cardVariants, defaultCardVariant } = useEngineTheme();
	const styles = cardVariants[variant] ?? defaultCardVariant;
	const Icon = icon ? ICONS[icon] : undefined;
	const onMountRef = useRef(onMount);
	onMountRef.current = onMount;

	useEffect(() => {
		onMountRef.current?.();
	}, []);

	return (
		<div className={cn("rounded-md border", styles.bg, styles.border)}>
			{title && (
				<div className={cn("flex items-center gap-2 px-3 py-2", styles.headerColor)}>
					{Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
					<span className="text-xs font-medium">{title}</span>
				</div>
			)}
			<div className={cn("px-3 py-2", title && "border-t border-gray-100")}>{children}</div>
		</div>
	);
}
