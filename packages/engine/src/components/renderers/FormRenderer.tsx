import type { FormField } from "../../types";

interface FormRendererProps {
	fields: FormField[];
}

export function FormRenderer({ fields }: FormRendererProps) {
	return (
		<div className="divide-y divide-gray-100 rounded-lg border border-gray-200 bg-white">
			{fields.map((field, i) => (
				<div key={`${field.label}-${i}`} className="px-3.5 py-2.5">
					<p className="text-[11px] font-medium uppercase tracking-wide text-gray-400">{field.label}</p>
					<p className="mt-0.5 text-sm text-gray-800">{field.value}</p>
				</div>
			))}
		</div>
	);
}
