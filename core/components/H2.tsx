import Flex from '@core/components/Flex';
import { HR } from '@core/components/HR';
import Text from '@core/components/Typography';

const H2 = (props: React.HTMLAttributes<HTMLHeadingElement>) => {
  const { children, id, ...rest } = props;

  return (
    <Flex
      alignItems="center"
      css={{
        marginTop: '5rem',
      }}
      gap="1"
    >
      <Text as="h2" id={id} variant="primary" weight="4" size="4" {...rest}>
        {children}
      </Text>
      <HR css={{ flex: 1, marginTop: '0.25rem' }} />
    </Flex>
  );
};

export default H2;
