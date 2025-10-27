import './index.css';
import { NavLink } from 'react-router-dom';

/**
 * Interface representing the props for the Terms of Service component.
 *
 * checked - Boolean with whether or not the box is checked.
 * onClickFunction - Function to run when the button is clicked.
 */
interface TermsOfServiceProps {
  checked: boolean;
  onClickFunction: (event: React.MouseEvent<HTMLElement>) => void;
}

/**
 * Represents the TagPage component which displays a list of tags
 * and provides functionality to handle tag clicks and ask a new question.
 */
const TermsOfServiceComponent = ({ checked, onClickFunction }: TermsOfServiceProps) => {
  return (
    <>
      <div className='terms_of_service'>
        <input type='checkbox' checked={checked} onClick={onClickFunction} />
        <p className='terms_of_service_text'>
          I agree to the <NavLink to='/tos'>Terms of Service</NavLink> of FakeStackOverflow.
        </p>
      </div>
    </>
  );
};

export default TermsOfServiceComponent;
