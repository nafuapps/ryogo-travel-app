import EmailFooter from "./emailFooter"

export function AddOwnerEmailTemplate({
  name,
  password,
  agencyName,
  link,
}: {
  name: string
  password: string
  agencyName?: string
  link: string
}) {
  return (
    <div>
      <h2>Welcome, {name}!</h2>
      <p>
        You have been added as another owner by {agencyName ?? "your agency"} on
        RyoGo. We are excited to have you on board!
      </p>
      <p>Your password is:</p>
      <h3>{password}</h3>
      <br />
      <p>Your can login to RyoGo here: {link}</p>
      <EmailFooter />
    </div>
  )
}
