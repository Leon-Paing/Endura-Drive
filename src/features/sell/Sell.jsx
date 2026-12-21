import VehicleScene from '../atmosphere/VehicleScene'
import { useState } from 'react'
import { Action, Field, Heading, Specs } from '../../shared/ui'
const steps = [
  ['Make', 'Model', 'Year'],
  ['Mileage (km)', 'Asking price ($)', 'Email'],
]
export default function Sell() {
  const [step, setStep] = useState(0)
  const [data, setData] = useState({})
  const summary = Object.entries(data)
    .map(([label, value]) => label + ' — ' + value)
    .join('\n')
  return (
    <section className="page split">
      <div>
        <Heading label={'Step 0' + (step + 1) + ' / 03'}>
          {['Sell your car', 'Price & contact', 'Review details'][step]}
        </Heading>
        {step < 2 ? (
          <form
            key={step}
            onSubmit={(event) => {
              event.preventDefault()
              setStep(step + 1)
            }}
          >
            {steps[step].map((label) => {
              const year = label === 'Year'
              return (
                <Field
                  required
                  key={label}
                  label={label}
                  type={
                    label === 'Email'
                      ? 'email'
                      : year || label.includes('(')
                        ? 'number'
                        : 'text'
                  }
                  min={year ? 1886 : 0}
                  max={year ? new Date().getFullYear() + 1 : undefined}
                  value={data[label] || ''}
                  onChange={(e) =>
                    setData({ ...data, [label]: e.target.value })
                  }
                />
              )
            })}
            <Action>Continue</Action>
          </form>
        ) : (
          <>
            <Specs rows={Object.entries(data)} />
            <p>
              Open the draft in your messaging app and send it to Endura Drive.
              Nothing has been sent yet.
            </p>
            <Action
              href={'sms:+959773456789?body=' + encodeURIComponent(summary)}
            >
              Prepare text message
            </Action>
            <p>Or call +95 9773456789 to discuss your car.</p>
          </>
        )}
        {step > 0 && (
          <button className="back" onClick={() => setStep(step - 1)}>
            ← Back
          </button>
        )}
      </div>
      <VehicleScene blueprint />
    </section>
  )
}
