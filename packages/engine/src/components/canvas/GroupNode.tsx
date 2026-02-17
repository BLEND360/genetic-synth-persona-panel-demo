import { type NodeProps, NodeResizer } from "@xyflow/react";
import { LAYOUT_MODE } from "../../layout/layoutMode";

interface GroupNodeData {
	label: string;
	[key: string]: unknown;
}

export function GroupNode({ data, selected }: NodeProps) {
	const { label } = data as GroupNodeData;

	return (
		<div
			className="flex items-start rounded-lg border border-dashed border-gray-300 bg-gray-100/60 px-3 pt-2 pb-2"
			style={{ width: "100%", height: "100%" }}
		>
			{LAYOUT_MODE && (
				<NodeResizer
					isVisible={selected}
					minWidth={200}
					minHeight={100}
					lineClassName="!border-teal-400"
					handleClassName="!h-2.5 !w-2.5 !border-teal-600 !bg-teal-500"
				/>
			)}
			<span className="text-[10px] font-medium uppercase tracking-widest text-gray-400">{label}</span>
		</div>
	);
}
