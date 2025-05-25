import { View, Text, StyleSheet } from 'react-native'
import React, { useState } from 'react'
import Input from '../../components/ui/Input'
import Button from '../../components/ui/Button'
import theme from '../../theme'
import Typography from '../../components/ui/Typography'

const LoginScreen = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  return (
    <View style={styles.container}>
      <Typography variant="displayMd" style={{ marginBottom: 16 }}>Login</Typography>
      <Input
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        style={styles.input}
      />
      <Input
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        secureTextEntry
        style={styles.input}
      />
      <Button title="Login" onPress={() => { }} style={styles.button} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: theme.colors.gray[50],
  },
  title: {
    fontFamily: theme.typography.fontFamily.geist,
    fontSize: theme.typography.variants.displayMd.fontSize,
    fontWeight: '700',
    color: theme.colors.primary[900],
    marginBottom: 32,
  },
  input: {
    width: '100%',
  },
  button: {
    width: '100%',
    marginTop: 12,
  },
})

export default LoginScreen