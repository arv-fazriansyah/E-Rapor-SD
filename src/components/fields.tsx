import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'

type PickProps = {
  value: string
  onChange: (v: string) => void
  options: [string, string][]
  placeholder?: string
  className?: string
  name?: string
}

export function Pick({ value, onChange, options, placeholder, className, name }: PickProps) {
  return (
    <Select value={value} onValueChange={onChange} name={name}>
      <SelectTrigger className={className ?? 'w-full'}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map(([v, l]) => (
          <SelectItem key={v} value={v}>
            {l}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function Field({ label, className, ...props }: React.ComponentProps<typeof Input> & { label: string }) {
  return (
    <Label className={`grid gap-2 ${className ?? ''}`}>
      {label}
      <Input {...props} />
    </Label>
  )
}

export function Area({ label, className, ...props }: React.ComponentProps<typeof Textarea> & { label: string }) {
  return (
    <Label className={`grid gap-2 ${className ?? ''}`}>
      {label}
      <Textarea {...props} />
    </Label>
  )
}
