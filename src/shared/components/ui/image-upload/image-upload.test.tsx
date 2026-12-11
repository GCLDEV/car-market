import { Alert } from 'react-native';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import { ImageUpload } from './index';
import { uploadService } from '@/shared/services/uploadService';
import { renderWithProviders } from '@test-utils/render';

type AlertButton = { text?: string; onPress?: () => void };

describe('ImageUpload', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it('shows a permission message when gallery access is denied', async () => {
    jest
      .mocked(ImagePicker.requestMediaLibraryPermissionsAsync)
      .mockResolvedValue({ status: 'denied' } as never);
    const alert = jest.spyOn(Alert, 'alert');
    const upload = jest.spyOn(uploadService, 'image');

    await renderWithProviders(<ImageUpload placeholder="Adicionar foto" />);
    await fireEvent.press(screen.getByText('Adicionar foto'));

    const buttons = alert.mock.calls[0][2] as AlertButton[];
    buttons.find((button) => button.text === 'Galeria')?.onPress?.();

    await waitFor(() =>
      expect(alert).toHaveBeenCalledWith(
        'Permissão necessária',
        expect.stringContaining('galeria'),
        [{ text: 'OK' }],
      ),
    );
    expect(upload).not.toHaveBeenCalled();
  });

  it('uploads the selected image and returns the remote URL', async () => {
    jest
      .mocked(ImagePicker.requestMediaLibraryPermissionsAsync)
      .mockResolvedValue({ status: 'granted' } as never);
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///tmp/car.jpg' }],
    } as never);
    jest.spyOn(uploadService, 'image').mockResolvedValue('https://cdn.example.com/car.jpg');
    const alert = jest.spyOn(Alert, 'alert');
    const onChange = jest.fn();

    await renderWithProviders(
      <ImageUpload placeholder="Adicionar foto" onChange={onChange} />,
    );
    await fireEvent.press(screen.getByText('Adicionar foto'));
    const buttons = alert.mock.calls[0][2] as AlertButton[];
    buttons.find((button) => button.text === 'Galeria')?.onPress?.();

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith('https://cdn.example.com/car.jpg'),
    );
  });

  it('falls back to the local URI when the upload fails', async () => {
    jest
      .mocked(ImagePicker.requestCameraPermissionsAsync)
      .mockResolvedValue({ status: 'granted' } as never);
    jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'file:///tmp/photo.jpg' }],
    } as never);
    jest.spyOn(uploadService, 'image').mockRejectedValue(new Error('upload failed'));
    const alert = jest.spyOn(Alert, 'alert');
    const onChange = jest.fn();

    await renderWithProviders(
      <ImageUpload placeholder="Adicionar foto" onChange={onChange} />,
    );
    await fireEvent.press(screen.getByText('Adicionar foto'));
    const buttons = alert.mock.calls[0][2] as AlertButton[];
    buttons.find((button) => button.text === 'Câmera')?.onPress?.();

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith('file:///tmp/photo.jpg'),
    );
    expect(alert).toHaveBeenCalledWith(
      'Erro',
      'Não foi possível enviar a imagem. Tente novamente.',
    );
  });
});
