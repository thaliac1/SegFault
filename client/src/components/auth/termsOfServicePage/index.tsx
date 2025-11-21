import './index.css';

/**
 * Represents the TermsOfService Page component which displays the site's Terms Of Service.
 */
const TermsOfServicePage = () => {
  return (
    <div>
      <div>
        <h1 className='terms_of_service_title'>Terms of Service</h1>
      </div>
      <div>
        <p className='terms_of_service_body'>
          These terms are the full agreement between SegFault, Inc. (“SegFault”) and you
          (“Customer”) regarding use of our services (“Services”). By using the Services, you agree
          to these terms, which may be updated anytime by posting new terms online.
        </p>
        <h3 className='terms_of_service_subheader'>1. Definitions</h3>
        <ul>
          <li>Services: SegFault's software and related tools.</li>
          <li> Content: Anything you upload or create using the Services.</li>
          <li> User: Anyone with an account under your organization. Subscription</li>
          <li>
            Term: The time period (monthly or annual) you’ve paid for. Documentation: Instructions
            and materials provided by SegFault.
          </li>
        </ul>

        <h3 className='terms_of_service_subheader'>2. Use of Services</h3>
        <ul>
          <li>
            License: SegFault gives you a limited, non-exclusive right to use the Services for your
            internal purposes during your subscription.
          </li>
          <li>
            Ownership: You keep rights to your Content; SegFault keeps rights to the Services.
          </li>
          <li> User: Anyone with an account.</li>
          <li>
            Restrictions: You may not share accounts, resell the Services, reverse engineer, or use
            the Services for anything illegal or harmful.
          </li>
          <li>Usage Data: SegFault may collect anonymous usage data to improve the Services.</li>
        </ul>

        <h3 className='terms_of_service_subheader'>3. Accounts and Responsibility</h3>
        <p className='terms_of_service_body'>
          You, the customer, is responsible for managing your organization's users and activity
          within the Services. The person who creates the account must be authorized to agree to
          these terms on behalf of your organization.
        </p>

        <h3 className='terms_of_service_subheader'>4. Termination</h3>
        <p className='terms_of_service_body'>
          This agreement stays in effect until your subscription ends or either party terminates it
          for a serious breach not fixed within 30 days. After termination, SegFault has no further
          obligation to store or return your data unless required by law.
        </p>

        <h3 className='terms_of_service_subheader'>5. Confidentiality & Data Protection</h3>
        <p className='terms_of_service_body'>
          Both parties agree to keep each other’s confidential information private and to follow all
          applicable data protection laws when handling personal data.
        </p>
        <h3 className='terms_of_service_subheader'>6. Warranties</h3>
        <p className='terms_of_service_body'>
          The Services are provided “as is.” SegFault makes no guarantees about uptime, performance,
          or fitness for a specific purpose. You promise to use the Services legally and only with
          content you have rights to.
        </p>
        <h3 className='terms_of_service_subheader'>7. Indemnification</h3>
        <p className='terms_of_service_body'>
          You agree to protect SegFault from claims related to your misuse of the Services. SegFault
          will defend you against claims that its Services infringe someone else’s intellectual
          property rights.
        </p>
        <h3 className='terms_of_service_subheader'>8. Liability</h3>
        <p className='terms_of_service_body'>
          SegFault IS NOT RESPONSIBLE FOR INDIRECT OR CONSEQUENTIAL DAMAGES, INCLUDING LOSS OF DATA,
          PROFITS, OR BUSINESS, EVEN IF ADVISED OF THE POSSIBILITY.
        </p>
      </div>
    </div>
  );
};

export default TermsOfServicePage;
