import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { ToolParameter } from "@/hooks/useTools";
import { sanitizeInput } from "@/lib/validation";

interface DynamicParameterFormProps {
  parameters: ToolParameter[];
  values: Record<string, unknown>;
  onParameterChange: (key: string, value: unknown) => void;
}

export function DynamicParameterForm({
  parameters,
  values,
  onParameterChange,
}: DynamicParameterFormProps) {
  if (!parameters || parameters.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <p>No parameters required for this tool.</p>
      </div>
    );
  }

  const renderParameterInput = (param: ToolParameter) => {
    const value = values[param.name] ?? param.default ?? '';
    const paramKey = param.name;

    // Handle different parameter types
    if (param.type === 'boolean') {
      return (
        <div key={paramKey} className="flex items-center space-x-2">
          <Checkbox
            id={paramKey}
            checked={value === true || value === 'true'}
            onCheckedChange={(checked) => onParameterChange(paramKey, checked)}
          />
          <Label htmlFor={paramKey} className="cursor-pointer">
            {param.description || param.name}
            {param.required && <span className="text-destructive ml-1">*</span>}
          </Label>
        </div>
      );
    }

    if (param.allowed && param.allowed.length > 0) {
      // Select dropdown for allowed values
      return (
        <div key={paramKey} className="space-y-2">
          <Label htmlFor={paramKey}>
            {param.description || param.name}
            {param.required && <span className="text-destructive ml-1">*</span>}
          </Label>
          <Select
            value={String(value)}
            onValueChange={(val) => onParameterChange(paramKey, val)}
          >
            <SelectTrigger id={paramKey}>
              <SelectValue placeholder={`Select ${param.name}`} />
            </SelectTrigger>
            <SelectContent>
              {param.allowed.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      );
    }

    // Text input for string/number types
    const inputType = param.type === 'number' ? 'number' : 'text';
    const isMultiline = param.description && param.description.length > 100;

    if (isMultiline) {
      return (
        <div key={paramKey} className="space-y-2">
          <Label htmlFor={paramKey}>
            {param.description || param.name}
            {param.required && <span className="text-destructive ml-1">*</span>}
          </Label>
          <Textarea
            id={paramKey}
            value={String(value)}
            onChange={(e) => {
              const sanitized = sanitizeInput(e.target.value);
              onParameterChange(paramKey, sanitized);
            }}
            placeholder={param.default ? String(param.default) : `Enter ${param.name}`}
            rows={3}
          />
        </div>
      );
    }

    return (
      <div key={paramKey} className="space-y-2">
        <Label htmlFor={paramKey}>
          {param.description || param.name}
          {param.required && <span className="text-destructive ml-1">*</span>}
        </Label>
        <Input
          id={paramKey}
          type={inputType}
          value={String(value)}
          onChange={(e) => {
            let val: unknown = e.target.value;
            if (param.type === 'number') {
              val = e.target.value ? Number(e.target.value) : '';
            } else {
              val = sanitizeInput(e.target.value);
            }
            onParameterChange(paramKey, val);
          }}
          placeholder={param.default ? String(param.default) : `Enter ${param.name}`}
          required={param.required}
        />
        {param.default && (
          <p className="text-xs text-muted-foreground">
            Default: {String(param.default)}
          </p>
        )}
      </div>
    );
  };

  // Separate required and optional parameters
  const requiredParams = parameters.filter(p => p.required);
  const optionalParams = parameters.filter(p => !p.required);

  return (
    <div className="space-y-6">
      {requiredParams.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground">Required Parameters</h3>
          {requiredParams.map(renderParameterInput)}
        </div>
      )}

      {optionalParams.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-muted-foreground">Optional Parameters</h3>
          {optionalParams.map(renderParameterInput)}
        </div>
      )}
    </div>
  );
}

