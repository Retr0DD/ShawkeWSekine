import React, { useState } from 'react';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  View,
  Text,
  Alert,
  ScrollView,
  Image,
  TouchableOpacity
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';

import { useGlobalContext } from '../../context/GlobalProvider';
import { createRecipe } from '../../lib/apiClient';
import { FormField, CustomButton } from '../../components';

const Create = () => {
  const { user } = useGlobalContext();
  const [form, setForm] = useState({ title: '', description: '' });
  const [ingredients, setIngredients] = useState([{ name: '', quantity: '' }]);
  const [steps, setSteps] = useState(['']);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  // Ingredient handlers
  const handleIngredientChange = (idx, field, value) => {
    const updated = [...ingredients];
    updated[idx][field] = value;
    setIngredients(updated);
  };
  const addIngredient = () =>
    setIngredients([...ingredients, { name: '', quantity: '' }]);
  const removeIngredient = () => {
    if (ingredients.length > 1) {
      setIngredients(ingredients.slice(0, -1));
    }
  };

  // Step handlers
  const handleStepChange = (idx, value) => {
    const updated = [...steps];
    updated[idx] = value;
    setSteps(updated);
  };
  const addStep = () => setSteps([...steps, '']);
  const removeStep = () => {
    if (steps.length > 1) {
      setSteps(steps.slice(0, -1));
    }
  };

  // Image handlers
  const pickImageFromGallery = async () => {
    try {
      // 1. Request permission
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission required',
          'You need to allow photo access to pick images.'
        );
        return;
      }
  
      // 2. Launch the gallery (note mediaTypes is an array of strings)
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],   // ← use a string array, not MediaType.Images
        quality: 1,
      });
  
      // 3. Check cancellation
      if (result.canceled) {
        console.log('User cancelled image picker');
        return;
      }
  
      // 4. Add the picked image
      const asset = result.assets[0];
      setImages((prev) => [...prev, { uri: asset.uri }]);
    } catch (err) {
      console.error('ImagePicker error:', err);
      Alert.alert('Error picking image', err.message);
    }
  };
  const removeImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  // Submit handler
  const submit = async () => {
    if (!form.title || !form.description) {
      return Alert.alert('Error', 'Please enter title and description.');
    }
    setLoading(true);
    try {
      const result = await createRecipe({
        user_id: user.id,
        title: form.title,
        description: form.description,
        ingredients,
        steps,
        images,
      });
      Alert.alert('Success', `Recipe created (ID: ${result.id})`);
      router.push('/home');
    } catch (err) {
      console.error('Create recipe error:', err);
      Alert.alert('Error', err.response?.data || err.message);
    } finally {
      setLoading(false);
      setForm({ title: '', description: '' });
      setIngredients([{ name: '', quantity: '' }]);
      setSteps(['']);
      setImages([]);
    }
  };

  return (
    <SafeAreaView className="bg-primary h-full">
      <ScrollView className="px-4 my-6">
        <Text className="text-2xl text-white font-psemibold">
          Create Recipe
        </Text>

        {/* Title & Description */}
        <FormField
          title="Title"
          value={form.title}
          placeholder="Enter recipe title..."
          handleChangeText={(t) => setForm({ ...form, title: t })}
          otherStyles="mt-5"
        />
        <FormField
          title="Description"
          value={form.description}
          placeholder="Describe your recipe..."
          handleChangeText={(t) => setForm({ ...form, description: t })}
          otherStyles="mt-5"
          multiline
        />

        {/* Ingredients Section */}
        <Text className="mt-8 text-white font-psemibold text-lg">
          Ingredients
        </Text>
        {ingredients.map((ing, idx) => (
          <View key={idx} className="flex-row space-x-2 mt-4">
            <FormField
              title="Name"
              value={ing.name}
              placeholder="Ingredient"
              handleChangeText={(t) =>
                handleIngredientChange(idx, 'name', t)
              }
              otherStyles="flex-1"
            />
            <FormField
              title="Qty"
              value={ing.quantity}
              placeholder="Qty"
              handleChangeText={(t) =>
                handleIngredientChange(idx, 'quantity', t)
              }
              otherStyles="w-24"
            />
          </View>
        ))}
        <View className="flex-row mt-4">
          <CustomButton
            title="Add Ingredient"
            handlePress={addIngredient}
            containerStyles="flex-1 mr-2 justify-center items-center"
            textStyles="text-center"
          />
          <CustomButton
            title="Remove Ingredient"
            handlePress={removeIngredient}
            containerStyles="flex-1 bg-gray-300 ml-2 justify-center items-center"
            textStyles="text-center "
          />
        </View>

        {/* Steps Section */}
        <Text className="mt-8 text-white font-psemibold text-lg">Steps</Text>
        {steps.map((step, idx) => (
          <View key={idx} className="mt-4">
            <FormField
              title={`Step ${idx + 1}`}
              value={step}
              placeholder="Describe this step..."
              handleChangeText={(t) => handleStepChange(idx, t)}
              otherStyles=""
              multiline
            />
          </View>
        ))}
        <View className="flex-row mt-4">
          <CustomButton
            title="Add Step"
            handlePress={addStep}
            containerStyles="flex-1 mr-2 justify-center items-center"
            textStyles="text-center"
          />
          <CustomButton
            title="Remove Step"
            handlePress={removeStep}
            containerStyles="flex-1 bg-gray-300 ml-2 justify-center items-center"
            textStyles="text-center "
          />
        </View>

        {/* Photos Section */}
        <Text className="mt-8 text-white font-psemibold text-lg">Photos</Text>
        <View className="flex-row flex-wrap mt-4">
          {images.map((img, idx) => (
            <View key={idx} className="mr-2 mb-2 relative">
              <Image
                source={{ uri: img.uri }}
                className="w-20 h-20 rounded"
              />
              <TouchableOpacity
                onPress={() => removeImage(idx)}
                className="absolute top-0 right-0 bg-gray-700 p-1 rounded-full"
              >
                <Text className="text-white text-xs">×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
        <CustomButton
          title="Add Photo"
          handlePress={pickImageFromGallery}
          containerStyles="mt-4 justify-center items-center"
          textStyles="text-center"
        />

        {/* Submit Button */}
        <CustomButton
          title="Submit Recipe"
          handlePress={submit}
          containerStyles="mt-7"
          isLoading={loading}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

export default Create;
