import { CircleIcon } from "../../theme/icons";
import { useEngineTheme } from "../../theme/ThemeContext";

interface NodeIconProps {
	type: string;
	className?: string;
}

export function NodeIcon({ type, className }: NodeIconProps) {
	const { nodeIcons } = useEngineTheme();
	const Icon = nodeIcons[type] ?? CircleIcon;
	return <Icon className={className} />;
}
